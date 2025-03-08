import express from 'express';
import { getPaymentDetails , createPayment,getPaymentId} from '../controllers/payment.controller.js';

const router = express.Router();

router.get('/payment-details/:id', getPaymentDetails);
router.post('/create-payment/:id', createPayment);
router.get('/payment-id', getPaymentId);

export default router;