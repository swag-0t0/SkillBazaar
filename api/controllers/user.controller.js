import User from "../models/user.model.js";
import Gig from "../models/gig.model.js"; 
import jwt from "jsonwebtoken";
import createError from "../utils/createError.js";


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
      res.status(200).json(user);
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
    // Prepare fields to update, excluding password changes here
    const updateData = { ...req.body };
    delete updateData.password; // Prevent password update through this endpoint

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      {
        $set: updateData,
      },
      { new: true, runValidators: true } // Return updated doc & run schema validators
    );

    if (!updatedUser) {
      return next(createError(404, "User not found"));
    }

    const { password, ...userInfo } = updatedUser._doc;
    res.status(200).send(userInfo);

  } catch (err) {
    // Handle potential validation errors (e.g., unique email)
    if (err.code === 11000) { // MongoDB duplicate key error
        return next(createError(400, "Email or Username already exists."));
    }
    next(err);
  }
};

export const getTopRatedSellers = async (req, res) => {
  try {
    // Add debug log for initial check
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
          // Ensure we only get sellers with at least one gig
          gigCount: { $gt: 0 }
        }
      },
      {
        $sort: { 
          avgRating: -1,
          totalReviews: -1  // Secondary sort by number of reviews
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
        const user = await User.findById(seller._id);
        if (!user) {
          console.log(`No user found for ID: ${seller._id}`);
          return null;
        }
        return {
          id: user._id,
          username: user.username,
          avatar: user.img,
          rating: seller.avgRating.toFixed(1),
          reviewCount: seller.totalReviews,
          totalSales: seller.totalSales,
          successRate: ((seller.totalSales / (seller.totalSales + 1)) * 100).toFixed(0),
          gigCount: seller.gigCount
        };
      })
    );

    // Filter out any null values from sellers without user records
    const validSellerDetails = sellerDetails.filter(seller => seller !== null);

    // Final debug log
    //console.log("Final sellers count:", validSellerDetails.length);

    res.status(200).json(validSellerDetails);
  } catch (err) {
    console.error("Error in getTopRatedSellers:", err);
    res.status(500).json({ message: err.message });
  }
};