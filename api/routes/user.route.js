import express from "express"
import { 
  deleteUser, 
  getUser, 
  updateUser,
  getTopRatedSellers
} from "../controllers/user.controller.js";
import { verifyToken } from "../middleware/jwt.js";

const router = express.Router();

// Routes

router.get("/:id", getUser);
router.delete("/:id", verifyToken, deleteUser);
router.put("/:id", verifyToken, updateUser);
router.get("/sellers/top-rated", getTopRatedSellers);

export default router;