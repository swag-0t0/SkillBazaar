import Gig from "../models/gig.model.js";
import User from "../models/user.model.js";
import Payment from "../models/payment.model.js";
import createError from "../utils/createError.js";

export const getPaymentDetails = async (req, res, next) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) {
      return next(createError(404, "Gig not found"));
    }

    const buyer = await User.findById(req.query.userId);
    if (!buyer){
      return next(createError(404, "Buyer not found"));
    }

    res.status(200).json({
      total_amount: gig.price,
      currency: 'BDT',
      tran_id: `TRANSACTION_${Date.now()}`, // Generate a unique transaction ID
      cus_name: buyer.username,
      cus_email: buyer.email
    });
  } catch (error) {
    next(error);
  }
};

export const createPayment = async (req, res, next) => {
  try {
    const phoneNumber = req.body.phoneNumber;
    if (!phoneNumber || phoneNumber.length !== 11 || !/^\d+$/.test(phoneNumber)) {
      return next(createError(400, "Phone number not valid"));
    }
    const newPayment = new Payment({
      gigId: req.params.id,
      userId: req.body.userId,
      total_amount: req.body.total_amount,
      currency: req.body.currency,
      tran_id: req.body.tran_id,
      cus_name: req.body.cus_name,
      cus_email: req.body.cus_email,
      address: req.body.address,
      district: req.body.district,
      postcode: req.body.postcode,
      phoneNumber: req.body.phoneNumber,
    });

    const savedPayment = await newPayment.save();
    res.status(201).json(savedPayment);
  } catch (error) {
    next(error);
  }
};

export const getPaymentId = async (req, res, next) => {
  try {
    const payment = await Payment.findOne({ userId: req.query.userId });
    if (!payment) {
      return next(createError(404, "Payment not found"));
    }

    res.status(200).json({ gigId: payment.gigId });
  } catch (error) {
    next(error);
  }
};

export const getPaymentInfo = async (req, res, next) => {
  try {
    const payment = await Payment.findOne({ 
      tran_id: req.params.transactionId 
    });

    if (!payment) {
      return next(createError(404, "Payment information not found"));
    }

    // Return complete payment information needed for receipt
    res.status(200).json({
      payment_intent: payment.tran_id,
      total_amount: payment.total_amount,
      currency: payment.currency,
      cus_name: payment.cus_name,
      cus_email: payment.cus_email,
      address: payment.address,
      district: payment.district,
      postcode: payment.postcode,
      phoneNumber: payment.phoneNumber,
      createdAt: payment.createdAt
    });
  } catch (error) {
    next(error);
  }
};
// Other functions like intent, paymentSuccess, paymentFail, paymentCancel...