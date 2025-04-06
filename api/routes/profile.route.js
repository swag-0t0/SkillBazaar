import express from "express";
import { getProfile, updateProfile, createBlogPost, voteBlogPost, deleteBlogPost, createBlogReply } from "../controllers/profile.controller.js";
import { verifyToken } from "../middleware/jwt.js";

const router = express.Router();

router.get("/:id", getProfile);
router.put("/", verifyToken, updateProfile);
router.post("/blog", verifyToken, createBlogPost);
router.post("/blog/:id/vote", verifyToken, voteBlogPost);
router.delete("/blog/:id", verifyToken, deleteBlogPost);
router.post("/blog/:blogId/replies", verifyToken, createBlogReply);

export default router; 