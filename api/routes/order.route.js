import express from "express"
import { verifyToken } from "../middleware/jwt.js";
import { getOrder, getPopularCategories, initiateRefund, intent, refundQuery, validatePayment } from "../controllers/order.controller.js"
const router = express.Router();

//router.post("/:gigId",verifyToken,createOrder)

//router.post("/",verifyToken,createOder)



router.get("/", verifyToken, getOrder)
router.get("/popular-categories", getPopularCategories)

router.post("/create-payment-intent/:id", verifyToken, intent)
router.post("/validate-payment", verifyToken, validatePayment);
router.post("/initiate-refund", verifyToken, initiateRefund);
router.post("/refund-query", verifyToken, refundQuery);

export default router;