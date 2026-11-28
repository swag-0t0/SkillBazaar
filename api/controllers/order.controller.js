import createError from "../utils/createError.js"
import Order from "../models/order.model.js"
import Gig from "../models/gig.model.js"
import Payment from "../models/payment.model.js";
import Review from "../models/review.model.js";
import dotenv from 'dotenv';
dotenv.config();
import SSLCommerzPayment from 'sslcommerz-lts';
import { generateReceipt } from '../utils/generateReceipt.js';




export const intent = async (req, res, next) => {

  try {
    //console.log("Intent function called");
    const { id: paymentId } = req.params; // paymentID from URL
    const { userId, gigId } = req.body; // User ID gigId from request body
    //const {  } = sslcommerz;

    // console.log("Fetching payment details for paymentId:", paymentId);
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return next(createError(404, "Payment details not found"));
    }
    //console.log("Payment details fetched:", payment);

    // console.log("Fetching gig details for gigId:", gigId);
    const gig = await Gig.findById(gigId);
    if (!gig) {
      return next(createError(404, "Gig not found"));
    }
    //console.log("Gig details fetched:", gig);
    if (gig.userId === userId) {
      return res.status(403).json({
        success: false,
        message: "You cannot purchase your own gig"
      });
    }


    const paymentData = {
      total_amount: payment.total_amount,
      currency: payment.currency,
      tran_id: payment.tran_id,
      //success_url: `${process.env.CLIENT_URL}/paymentsuccess/${payment.tran_id}?gigId=${gigId}`,
      success_url: `${process.env.SERVER_URL}/api/orders/paymentsuccess/${payment.tran_id}?gigId=${gigId}`,
      fail_url: `${process.env.CLIENT_URL}/gig/${gigId}`,
      cancel_url: `${process.env.CLIENT_URL}/gig/${gigId}?payment_status=cancel`,
      ipn_url: `${process.env.SERVER_URL}/api/orders/payment-ipn`,
      shipping_method: 'NO',
      product_name: gig.title,
      product_category: 'service',
      product_profile: 'general',
      cus_name: payment.cus_name,
      cus_email: payment.cus_email,
      cus_add1: payment.address,
      cus_city: payment.district,
      cus_postcode: payment.postcode,
      cus_country: 'Bangladesh',
      cus_phone: payment.phoneNumber,
      multi_card_name: 'mastercard,visacard,amexcard',
      value_a: userId,
      value_b: gigId,
    };
    //console.log("Payment data prepared:", paymentData);

    const sslcz = new SSLCommerzPayment(
      process.env.SSLCOMMERZ_STORE_ID,
      process.env.SSLCOMMERZ_STORE_PASSWORD,
      false // Set to true for live environment
    );

    //console.log("Initializing SSLCommerz payment...");
    sslcz.init(paymentData).then(async (apiResponse) => {
      if (apiResponse.status === 'SUCCESS') {
        console.log("Payment initialization successful, creating order...");
        const newOrder = new Order({
          gigId: gig._id,
          img: gig.cover,
          title: gig.title,
          buyerId: userId,
          sellerId: gig.userId,
          price: gig.price,
          payment_intent: paymentData.tran_id,
        });

        await newOrder.save();
        console.log("Order created successfully:");

        //Baki duita funciton e kaj kortehce na jonno ekhanei korlam
        // const updatedOrder = await Order.findOneAndUpdate(
        //   { payment_intent: tranId },
        //   { $set: { isCompleted: true } },
        //   { new: true }
        // )

        res.status(200).json({
          paymentUrl: apiResponse.GatewayPageURL,
          transactionId: paymentData.tran_id,
        });
      } else {
        console.error("Payment initialization failed:", apiResponse);
        return next(createError(500, "Payment initialization failed"));
      }
    }).catch((error) => {
      console.error("Payment initialization error:", error);
      return next(createError(500, "Payment initialization error: " + error.message));
    });

  } catch (error) {
    console.error("Error in intent function:", error);
    next(error);
  }
};


//Success url diye ei function e ase and eta kaj kore payment success kore then order er status change kore and redirect kore success page e.

export const handlePaymentSuccess = async (req, res, next) => {
  try {

    // Get tranId from URL parameters instead of query parameters
    const { tranId } = req.params;
    const gigId = req.query.gigId;

    // console.log("Request details:", {
    //   tranId,
    //   gigId,
    //   params: req.params,
    //   query: req.query,
    //   body: req.body
    // });

    if (!tranId) {
      console.error("Transaction ID is missing in the request");
      return res.redirect(`${process.env.CLIENT_URL}/gig/${gigId}?payment_status=error`);
    }

    // Transition order to completed only once to avoid double-counting sales on refresh
    let updatedOrder = await Order.findOneAndUpdate(
      { payment_intent: tranId, isCompleted: { $ne: true } },
      { $set: { isCompleted: true } },
      { new: true }
    );

    if (updatedOrder) {
      await Gig.findByIdAndUpdate(
        updatedOrder.gigId,
        { $inc: { sales: 1 } },
        { new: true }
      );
    } else {
      updatedOrder = await Order.findOne({ payment_intent: tranId });
    }

    if (!updatedOrder) {
      console.error("Order not found for transaction:", tranId);
      return res.redirect(`${process.env.CLIENT_URL}/gig/${gigId}?payment_status=error`);
    }

    console.log("Order updated successfully:");

    // Generate and store receipt URL
    const receiptUrl = await generateReceipt(updatedOrder);
   // console.log("Receipt generated successfully:", receiptUrl);

    // Update order with receipt URL
    await Order.findByIdAndUpdate(
      updatedOrder._id,
      { $set: { receiptUrl } },
      { new: true }
    );

    // Redirect to success page with both parameters
    const redirectUrl = `${process.env.CLIENT_URL}/paymentsuccess/${tranId}?gigId=${gigId || updatedOrder.gigId}&receipt=${encodeURIComponent(receiptUrl)}`;
    //console.log("Redirecting to:", redirectUrl);  
    return res.redirect(redirectUrl);

  } catch (error) {
    console.error("Error in handlePaymentSuccess:", error);
    const gigId = req.query.gigId;
    return res.redirect(`${process.env.CLIENT_URL}/gig/${gigId}?payment_status=error`);
  }
};


export const downloadReceipt = async (req, res, next) => {
  try {
    const { fileName } = req.params;
    const filePath = path.join('public', 'receipts', fileName);

    if (!await fs.pathExists(filePath)) {
      return next(createError(404, "Receipt not found"));
    }

    res.download(filePath);
  } catch (error) {
    next(error);
  }
};



//The IPN (Instant Payment Notification) handler is a backup system that provides an additional layer of security and reliability for payment processing. 
export const handlePaymentIPN = async (req, res) => {
  try {
    // console.log("IPN received with data:", req.body); // Log the incoming IPN data

    const {
      tran_id,
      status,
      risk_level,
      risk_title
    } = req.body;

    if (!tran_id || !status) {
      console.error("Missing required fields in IPN request:", req.body);
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Validate the payment status
    if (status === "VALID" || status === "VALIDATED") {
      // Payment is successful; only increment gig sales if transitioning to completed
      let updatedOrder = await Order.findOneAndUpdate(
        { payment_intent: tran_id, isCompleted: { $ne: true } },
        {
          $set: {
            isCompleted: true,
            riskLevel: risk_level || 'normal',
            riskTitle: risk_title || 'none'
          }
        },
        { new: true }
      );

      if (updatedOrder) {
        await Gig.findByIdAndUpdate(updatedOrder.gigId, { $inc: { sales: 1 } });
      } else {
        updatedOrder = await Order.findOneAndUpdate(
          { payment_intent: tran_id },
          {
            $set: {
              riskLevel: risk_level || 'normal',
              riskTitle: risk_title || 'none'
            }
          },
          { new: true }
        );
      }

      if (!updatedOrder) {
        console.error("Order not found for transaction:", tran_id);
        return res.status(404).json({ message: "Order not found" });
      }

    } else {
      // Payment failed or was canceled
      console.log("Payment failed or was canceled for transaction:");
    }

    // Respond to SSLCommerz with a 200 OK status
    res.status(200).json({ message: "IPN received" });
  } catch (error) {
    console.error("Error in handlePaymentIPN:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};




//order controller er main other features

export const getOrder = async (req, res, next) => {
  try {
    const orders = await Order.find({
      $or: [{ sellerId: req.userId }, { buyerId: req.userId }],
      isCompleted: true,
    }).sort({ createdAt: -1 });

    const buyerGigIds = orders
      .filter((o) => o.buyerId === req.userId)
      .map((o) => o.gigId);

    let reviewedGigSet = new Set();
    if (buyerGigIds.length > 0) {
      const existingReviews = await Review.find({
        userId: req.userId,
        gigId: { $in: buyerGigIds },
      }).select("gigId");
      reviewedGigSet = new Set(existingReviews.map((r) => r.gigId.toString()));
    }

    const ordersWithReviewState = orders.map((order) => ({
      ...order._doc,
      hasReviewed:
        order.buyerId === req.userId &&
        reviewedGigSet.has(order.gigId.toString()),
    }));

    res.status(200).send(ordersWithReviewState);
  } catch (err) {
    next(err);
  }
};


//this fucntion takes the items of popular section of Featured component
export const getPopularCategories = async (req, res, next) => {
  try {
    const popularCategoriesPipeline = await Gig.aggregate([
      {
        $group: {
          _id: { $toLower: "$catagory" }, 
          totalSales: { $sum: "$sales" },
          originalCategory: { $first: "$catagory" } 
        }
      },
      {
        $sort: { totalSales: -1 } 
      },
      {
        $limit: 4
      },
      {
        $project: {
          _id: 0, // Exclude the default _id field
          category: "$originalCategory" 
        }
      }
    ]).exec();

    // Extract just the category names from the result objects
    const categoryNames = popularCategoriesPipeline.map(item => item.category);

    res.status(200).json(categoryNames);
  } catch (err) {
    console.error("Error fetching popular categories by sales:", err); // Add specific log
    next(err);
  }
};


