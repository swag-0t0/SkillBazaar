import createError from "../utils/createError.js"
import Order from "../models/order.model.js"
import Gig from "../models/gig.model.js"
import dotenv from 'dotenv';
dotenv.config();
import sslcommerz from 'sslcommerz-lts';

export const intent = async (req, res, next) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) {
      return next(createError(404, "Gig not found"));
    }

    const payment = new sslcommerz.SSLCommerzPayment(
      process.env.SSLCOMMERZ_STORE_ID,
      process.env.SSLCOMMERZ_STORE_PASSWORD,
      false
    ); 

    const paymentData = {
      total_amount: gig.price,
      currency: 'BDT',
      tran_id: 'TRANSACTION_ID', // replace with a unique transaction ID
      success_url: 'http://localhost:5000/api/orders/payment-success', // replace with your success URL
      fail_url: 'http://localhost:5000/api/orders/payment-fail', // replace with your fail URL
      cancel_url: 'http://localhost:5000/api/orders/payment-cancel', // replace with your cancel URL
      ipn_url: 'http://localhost:5000/api/orders/payment-ipn', // replace with your IPN URL
      product_profile: 'general',
      product_name: gig.title,
      product_category: 'service',
      product_profile: 'general',
      cus_name: req.user.name, // replace with customer's name
      cus_email: req.user.email, // replace with customer's email
      cus_add1: 'Customer Address', // replace with customer's address
      cus_city: 'Dhaka', // replace with customer's city
      cus_postcode: '1000', // replace with customer's postcode
      cus_country: 'Bangladesh', // replace with customer's country
      cus_phone: '01711111111', // replace with customer's phone number
      shipping_method: 'NO',
      multi_card_name: 'mastercard,visacard,amexcard',
      value_a: req.userId, // custom field to store user ID
      value_b: gig._id, // custom field to store gig ID
    };

    payment.init(paymentData).then(async (response) => {
      if (response.status === 'SUCCESS') {
        // Create the order after successful payment initialization
        const newOrder = new Order({
          gigId: gig._id,
          img: gig.cover,
          title: gig.title,
          buyerId: req.userId, // userId of whom create orders
          sellerId: gig.userId, // jar gig tar userId
          price: gig.price,
          payment_intent: response.tran_id,
        });

        await newOrder.save();

        res.status(200).json({
          paymentUrl: response.GatewayPageURL,
          transactionId: response.tran_id,
        });

      } else {
        return next(createError(500, "Payment initialization failed"));
      }
    }
  ).catch(error => {
      return next(createError(500, "Payment initialization error: " + error.message));
    });


  }
   catch (error) {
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
  