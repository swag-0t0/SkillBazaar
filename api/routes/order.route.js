import express from "express"
import { verifyToken } from "../middleware/jwt.js";
import {createOrder,getOrder, getPopularCategories} from "../controllers/order.controller.js"
const router= express.Router();

router.post("/:gigId",verifyToken,createOrder)
router.get("/",verifyToken,getOrder)
//router.post("/",verifyToken,createOder)
router.get("/popular-categories",getPopularCategories)

export default router;