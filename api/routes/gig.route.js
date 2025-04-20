import express from "express"
import { verifyToken } from "../middleware/jwt.js";
import {createGig,deleteGig,getGig,getGigs, getSimilarGigs} from "../controllers/gig.controller.js"
import { getTopRatedSellers } from "../controllers/user.controller.js";

const router = express.Router();
router.post("/",verifyToken,createGig)
router.delete("/:id",verifyToken,deleteGig)
router.get("/single/:id",getGig)
router.get("/",getGigs)
router.get("/top-rated-sellers", getTopRatedSellers);
router.get("/similar/:category/:currentGigId", getSimilarGigs);


export default router;
