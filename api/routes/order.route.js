import express from "express"
import { verifyToken } from "../middleware/jwt.js";
import {createOrder,getOrder, getPopularCategories,intent} from "../controllers/order.controller.js"
const router= express.Router();

router.post("/:gigId",verifyToken,createOrder)
router.post("/create-payment-intent/:id",verifyToken,intent)
router.get("/",verifyToken,getOrder)
//router.post("/",verifyToken,createOder)
router.get("/popular-categories",getPopularCategories)

export default router;