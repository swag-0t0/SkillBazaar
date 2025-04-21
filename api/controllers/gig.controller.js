import Gig from "../models/gig.model.js"
import User from "../models/user.model.js"; // Ensure User model is imported
import jwt from "jsonwebtoken"
import createError from "../utils/createError.js"


export const createGig = async (req, res, next) => {
   // console.log("createGig function triggered");

    if (!req.isSeller) {
        console.log("Unauthorized attempt: User is not a seller");
        return next(createError(403, "Only Sellers are able to create a Gig"));
    }

    // Validate required fields
    const requiredFields = ['title', 'desc', 'catagory', 'price'];
    const errors = {};
    
    requiredFields.forEach(field => {
        if (!req.body[field]) {
            errors[field] = `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
        }
    });

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({
            success: false,
            errors: errors
        });
    }

    const newGig = new Gig({
        userId: req.userId,
        sales: 0, 
        totalStars: 0, 
        starNumber: 0, 
        audio: req.body.audio, 
        ...req.body,
        createdAt: new Date(), 
    });

    try {
      //  console.log("Attempting to save gig for user:", req.userId);
       // console.log("Gig details:", newGig);

        const savedGig = await newGig.save();
       // console.log("Gig successfully saved with ID:", savedGig._id);
        
        res.status(201).json({
            success: true,
            message: "Gig created successfully",
            data: savedGig
        });
    } catch (err) {
        console.error("Error while saving gig:", err);
        next(createError(500, "Failed to create gig: " + err.message));
    }
};


export const deleteGig = async (req, res, next) => {
    try {
       // console.log(`Attempting to delete gig with id: ${req.params.id}`);
        
        const gig = await Gig.findById(req.params.id);
        
        if (!gig) {
            return next(createError(404, "Gig not found!"));
        }
        
        // Make sure the user is authorized to delete this gig
        if (gig.userId.toString() !== req.userId) {
            return next(createError(403, "You can only delete your own gigs!"));
        }

        await Gig.findByIdAndDelete(req.params.id);
        
        res.status(200).json({
            success: true,
            message: "Gig deleted successfully!"
        });
    } catch (error) {
        console.error("Error deleting gig:", error);
        next(error);
    }
}

export const getGig = async (req, res, next) => {
    try {
        const gig = await Gig.findById(req.params.id)
        if (!gig) next(createError(404, "Gig not found!"))
        res.status(200).send(gig)
    } catch (error) {
        next(error)
    }

}
export const getGigs = async (req, res, next) => {
    const q = req.query;
    //console.log("Received query parameters:", q);

    try {
        // Build the base filters object for non-search criteria
        const baseFilters = {};
        if (q.userId) {
            baseFilters.userId = q.userId;
        }
        if (q.category) {
            baseFilters.catagory = { $regex: new RegExp(q.category, "i") };
        }
        if (q.min || q.max) {
            baseFilters.price = {};
            if (q.min) baseFilters.price.$gte = parseInt(q.min);
            if (q.max) baseFilters.price.$lte = parseInt(q.max);
        }

        // Prepare the main query object
        let finalQuery = { ...baseFilters }; // Start with base filters

        // Handle the search parameter separately
        if (q.search) {
            const searchRegex = new RegExp(q.search, "i");

            // Find users matching the search term by username
            const matchingUsers = await User.find({ username: searchRegex }).select('_id');
            const matchingUserIds = matchingUsers.map(user => user._id.toString());

            // Create the $or condition for search
            const searchOrCondition = {
                $or: [
                    { title: searchRegex },
                    { catagory: searchRegex }, // Search in 'catagory' field
                    { userId: { $in: matchingUserIds } } // Match gigs from found users
                ]
            };

            // Combine search condition with base filters using $and
            // If baseFilters is empty, finalQuery becomes just the searchOrCondition
            if (Object.keys(baseFilters).length > 0) {
                finalQuery = {
                    $and: [
                        baseFilters, // Existing non-search filters
                        searchOrCondition // The search criteria
                    ]
                };
            } else {
                // If only search is provided, the $or is the entire query
                finalQuery = searchOrCondition;
            }
        }

        //console.log("Applied final query:", JSON.stringify(finalQuery, null, 2));

        // Determine sort order (keep existing logic)
        let sortQuery = {};
        switch (q.sort) {
            case "newest":
                sortQuery = { createdAt: -1 };
                break;
            case "best_selling":
                sortQuery = { sales: -1 };
                break;
            case "popular":
                sortQuery = { totalStars: -1 };
                break;
            default:
                sortQuery = { sales: -1 };
        }

        // console.log("Applied sort query:", sortQuery);

        const gigs = await Gig.find(finalQuery) // Use the final combined query
            .sort(sortQuery)
            .collation({ locale: "en" })
            .exec();

        res.status(200).json(gigs);
    } catch (error) {
        console.error("Error in getGigs:", error);
        next(error);
    }
};

export const getSimilarGigs = async (req, res, next) => {
    try {
        const { category, currentGigId } = req.params;
        
        const similarGigs = await Gig.find({
            catagory: category,
            _id: { $ne: currentGigId }, // Exclude current gig
        })
        .sort({ sales: -1 }) // Sort by popularity
        .limit(5); // Get only 5 gigs
        
        res.status(200).json(similarGigs);
    } catch (error) {
        next(error);
    }
};