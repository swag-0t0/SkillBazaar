import express from 'express';
import { 
  getPaymentDetails, 
  createPayment, 
  getPaymentId,
  getPaymentInfo
} from '../controllers/payment.controller.js';

const router = express.Router();

router.get('/payment-details/:id', getPaymentDetails);
router.post('/create-payment/:id', createPayment);
router.get('/payment-id', getPaymentId);
router.get('/:transactionId', getPaymentInfo);

export default router;