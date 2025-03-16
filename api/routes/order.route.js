import express from "express"
import { verifyToken } from "../middleware/jwt.js";
import { getOrder, getPopularCategories, handlePaymentIPN, handlePaymentSuccess, intent, downloadReceipt } from "../controllers/order.controller.js"
const router = express.Router();

//router.post("/:gigId",verifyToken,createOrder)

//router.post("/",verifyToken,createOder)



router.get("/", verifyToken, getOrder)
router.get("/popular-categories", getPopularCategories)
router.post("/create-payment-intent/:id", verifyToken, intent)



router.all("/paymentsuccess/:tranId", handlePaymentSuccess);
router.post("/payment-ipn", handlePaymentIPN);

//for downloading the receipt
router.get("/download-receipt/:fileName", downloadReceipt);


export default router;