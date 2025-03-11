import createError from "../utils/createError.js"
import Order from "../models/order.model.js"
import Gig from "../models/gig.model.js"
import Payment from "../models/payment.model.js";
import dotenv from 'dotenv';
dotenv.config();
import SSLCommerzPayment from 'sslcommerz-lts';


console.log("Before intent function");

export const intent = async (req, res, next) => {
 
  try {
    console.log("Intent function called");
    const { id: paymentId } = req.params; // paymentID from URL
    const { userId, gigId } = req.body; // User ID gigId from request body
    //const {  } = sslcommerz;

    console.log("Fetching payment details for paymentId:", paymentId);
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return next(createError(404, "Payment details not found"));
    }
    console.log("Payment details fetched:", payment);

    console.log("Fetching gig details for gigId:", gigId);
    const gig = await Gig.findById(gigId);
    if (!gig) {
      return next(createError(404, "Gig not found"));
    }
    console.log("Gig details fetched:", gig);

    const paymentData = {
      total_amount: payment.total_amount,
      currency: payment.currency,
      tran_id: payment.tran_id,
      success_url: `${process.env.CLIENT_URL}/pay/${gigId}?payment_status=success`,
      fail_url: `${process.env.CLIENT_URL}/pay/${gigId}?payment_status=fail`,
      cancel_url: `${process.env.CLIENT_URL}/pay/${gigId}?payment_status=cancel`,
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
        console.log("Order created successfully:", newOrder);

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



export const validatePayment = async (req, res, next) => {
  try {
    const { val_id } = req.body; // Validation ID from SSLCommerz response

    const sslcz = new SSLCommerzPayment(
      process.env.SSLCOMMERZ_STORE_ID,
      process.env.SSLCOMMERZ_STORE_PASSWORD,
      false // Set to true for live environment
    );

    const data = { val_id };

    sslcz.validate(data).then((apiResponse) => {
      // Process the response from SSLCommerz
      res.status(200).json(apiResponse);
    }).catch((error) => {
      return next(createError(500, "Payment validation error: " + error.message));
    });
  } catch (error) {
    next(error);
  }
};


export const initiateRefund = async (req, res, next) => {
  try {
    const { refund_amount, refund_remarks, bank_tran_id, refe_id } = req.body;

    const sslcz = new SSLCommerzPayment(
      process.env.SSLCOMMERZ_STORE_ID,
      process.env.SSLCOMMERZ_STORE_PASSWORD,
      false // Set to true for live environment
    );

    const data = {
      refund_amount,
      refund_remarks,
      bank_tran_id,
      refe_id,
    };

    sslcz.initiateRefund(data).then((apiResponse) => {
      // Process the response from SSLCommerz
      res.status(200).json(apiResponse);
    }).catch((error) => {
      return next(createError(500, "Refund initiation error: " + error.message));
    });
  } catch (error) {
    next(error);
  }
};


export const refundQuery = async (req, res, next) => {
  try {
    const { refund_ref_id } = req.body;

    const sslcz = new SSLCommerzPayment(
      process.env.SSLCOMMERZ_STORE_ID,
      process.env.SSLCOMMERZ_STORE_PASSWORD,
      false // Set to true for live environment
    );

    const data = { refund_ref_id };

    sslcz.refundQuery(data).then((apiResponse) => {
      // Process the response from SSLCommerz
      res.status(200).json(apiResponse);
    }).catch((error) => {
      return next(createError(500, "Refund query error: " + error.message));
    });
  } catch (error) {
    next(error);
  }
};

export const createOrder = async (req, res, next) => {
    try {
        const gig = await Gig.findById(req.params.gigId)
        if (!gig) {
            return next(createError(404, "Gig not found"));
        }

        const newOrder = new Order({
            gigId: gig._id,
            img: gig.cover,
            title: gig.title,
            buyerId: req.userId,            //userId of whom create orders
            sellerId: gig.userId,        //jar gig tar userId
            price: gig.price,
            payment_intent: "Temporary"
        })

        await newOrder.save();
        res.status(200).send("Successfull!")

    } catch (error) {
        next(error)
    }
}
export const getOrder = async (req, res, next) => {
    try {
      const orders = await Order.find({
        ...(req.isSeller ? { sellerId: req.userId } : { buyerId: req.userId }),
        isCompleted: true,
      });
  
      res.status(200).send(orders);
    } catch (err) {
      next(err);
    }
  };
  export const getPopularCategories = async (req, res, next) => {
    try {
      // Aggregating to find the most ordered gigs
      const mostOrderedGigs = await Order.aggregate([
        { $group: { _id: "$gigId", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 4 }
      ]).exec();
  
      const gigIds = mostOrderedGigs.map(order => order._id);
      const gigs = await Gig.find({ _id: { $in: gigIds } });
  
      const categories = gigs.map(gig => gig.catagory);
  
      // Ensure the categories are unique
      const uniqueCategories = [...new Set(categories)];
  
      res.status(200).json(uniqueCategories);
    } catch (err) {
      next(err);
    }
  };
  // export const getPopularGigs = async (req, res, next) => {
  //   try {
  //     // Aggregating to find the most ordered gigs
  //     const mostOrderedGigs = await Order.aggregate([
  //       { $group: { _id: "$gigId", count: { $sum: 1 } } }, // Count orders per gig
  //       { $sort: { count: -1 } }, // Sort by most orders
  //       { $limit: 10 } // Limit to top 10 gigs
  //     ]).exec();
  
  //     const gigIds = mostOrderedGigs.map(order => order._id); // Get gig IDs of most ordered gigs
  //     const gigs = await Gig.find({ _id: { $in: gigIds } }); // Fetch the gigs by IDs
  
  //     res.status(200).json(gigs); // Return the most ordered gigs
  //   } catch (err) {
  //     next(err);
  //   }
  // };
  