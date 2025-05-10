import express from "express";
import { addFavourite, removeFavourite, getFavourites, getFavouriteCount } from "../controllers/favourite.controller.js";
import { verifyToken } from "../middleware/jwt.js";
const router = express.Router();

router.post("/add", verifyToken, addFavourite);
router.post("/remove", verifyToken, removeFavourite);
router.get("/", verifyToken, getFavourites);
router.get("/count", verifyToken, getFavouriteCount);

export default router;