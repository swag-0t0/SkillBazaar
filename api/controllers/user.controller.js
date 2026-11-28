import User from "../models/user.model.js";
import Gig from "../models/gig.model.js";
import Order from "../models/order.model.js";
import jwt from "jsonwebtoken";
import createError from "../utils/createError.js";
import bcrypt from "bcrypt";

//Function to delete a user
export const deleteUser = async (req, res,next) => {
    
    jwt.verify(token, process.env.JWT_KEY, async (err, payload) => {
        if (err) return res.status(403).send("Token is not valid!");

        try {
            // Fetch the user by the ID provided in the request params
            const user = await User.findById(req.params.id);

            if (!user) {
                return next(createError(404,"User not found"));
            }

            // Check if the authenticated user's ID matches the user to be deleted
            if (req.userId !== user._id.toString()) {
                return next(createError(403,"You cannot delete this account"));
            }

            // Delete the user
            await User.findByIdAndDelete(req.params.id);
            res.status(200).send("Account Deleted!");
        } catch (err) {
            next(createError(500,"Something went wrong"));
        }
    });
};

export const getUser = async (req,res,next) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        return res.status(404).send("User not found");
      }

      let totalConfirmedOrders = 0;
      if (user.isSeller) {
        const [sellerGigs, confirmedOrderCount] = await Promise.all([
          Gig.find({ userId: user._id.toString() }).select("sales"),
          Order.countDocuments({ sellerId: user._id.toString(), isCompleted: true }),
        ]);
        const gigSales = sellerGigs.reduce((sum, g) => sum + (g.sales || 0), 0);
        totalConfirmedOrders = Math.max(confirmedOrderCount, gigSales);
      }

      const { password, ...info } = user._doc;
      res.status(200).json({ ...info, totalConfirmedOrders });
    } catch (err) {
      next(err);
    }
  };

// New function to update user details
export const updateUser = async (req, res, next) => {
  // Check if the authenticated user is the one being updated
  if (req.userId !== req.params.id) {
    return next(createError(403, "You can only update your own account!"));
  }
  try {
    // If there's a password change request
    if (req.body.oldPassword && req.body.password) {
      const user = await User.findById(req.userId);
      
      // Verify old password
      const isCorrect = await bcrypt.compare(req.body.oldPassword, user.password);
      if (!isCorrect) {
        return next(createError(400, "Current password is incorrect"));
      }

      // Hash new password
      const salt = await bcrypt.genSalt(10);
      req.body.password = await bcrypt.hash(req.body.password, salt);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      {
        $set: req.body
      },
      { new: true }
    );

    const { password, ...info } = updatedUser._doc;
    res.status(200).json(info);
  } catch (err) {
    next(err);
  }
};

export const getTopRatedSellers = async (req, res) => {
  try {

    //console.log("Starting top sellers query...");

    const topSellers = await Gig.aggregate([
      {
        $match: {
          starNumber: { $gt: 0 }
        }
      },
      {
        $group: {
          _id: "$userId",
          avgRating: { $avg: { $divide: ["$totalStars", "$starNumber"] } },
          totalReviews: { $sum: "$starNumber" },
          totalSales: { $sum: "$sales" },
          // Add a count of gigs per seller
          gigCount: { $sum: 1 }
        }
      },
      {
        $match: {
          
          gigCount: { $gt: 0 }
        }
      },
      {
        $sort: { 
          avgRating: -1,
          totalReviews: -1  
        }
      },
      {
        $limit: 15
      }
    ]);

    // Debug log after aggregation
   // console.log("Found sellers:", topSellers.length);
   // console.log("Aggregation result:", JSON.stringify(topSellers, null, 2));

    // Get detailed user information
    const sellerDetails = await Promise.all(
      topSellers.map(async (seller) => {
        const [user, confirmedOrderCount] = await Promise.all([
          User.findById(seller._id),
          Order.countDocuments({ sellerId: seller._id.toString(), isCompleted: true }),
        ]);
        if (!user) {
          console.log(`No user found for ID: ${seller._id}`);
          return null;
        }
        const totalSales = Math.max(confirmedOrderCount, seller.totalSales || 0);
        return {
          id: user._id,
          username: user.username,
          avatar: user.img,
          rating: seller.avgRating.toFixed(1),
          reviewCount: seller.totalReviews,
          totalSales,
          successRate: ((totalSales / (totalSales + 1)) * 100).toFixed(0),
          gigCount: seller.gigCount
        };
      })
    );

    const validSellerDetails = sellerDetails.filter(seller => seller !== null);


    //console.log("Final sellers count:", validSellerDetails.length);

    res.status(200).json(validSellerDetails);
  } catch (err) {
    console.error("Error in getTopRatedSellers:", err);
    res.status(500).json({ message: err.message });
  }
};