import express from "express"
import { verifyToken } from "../middleware/jwt.js";
import { createReview, getReviews, deleteReview, updateReviewLikes, addReply } from "../controllers/review.controller.js"
const router = express.Router()

router.post("/", verifyToken, createReview)
router.get("/:gigId", getReviews)
router.delete("/:id", deleteReview)
router.put("/:reviewId/like-dislike", verifyToken, updateReviewLikes);
router.post("/:reviewId/reply", verifyToken, addReply);

export default router;