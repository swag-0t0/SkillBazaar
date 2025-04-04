import Gig from "../models/gig.model.js"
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
        console.log(`Attempting to delete gig with id: ${req.params.id}`);
        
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
    //console.log("Received sort parameter:", q); // Debug log

    try {
        // Build filters object
        const filters = {
            // User filter
            ...(q.userId && { userId: q.userId }),
            // Category filter - make it case insensitive
            ...(q.category && {
                catagory: {
                    $regex: new RegExp(q.category, "i")
                }
            }),
            // Price range filter
            ...((q.min || q.max) && {
                price: {
                    ...(q.min && { $gte: parseInt(q.min) }),
                    ...(q.max && { $lte: parseInt(q.max) })
                }
            }),
            // Search filter in title and description
            ...(q.search && {
                $or: [
                    { title: { $regex: q.search, $options: "i" } },
                    { desc: { $regex: q.search, $options: "i" } }
                ]
            })
        };
        //console.log("Applied filters:", filters);
        // Determine sort order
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
                sortQuery = { sales: -1 }; // Default to best_selling
        }

       // console.log("Applied sort query:", sortQuery);

        const gigs = await Gig.find(filters)
            .sort(sortQuery)
            .collation({ locale: "en" }) // Add collation for proper string sorting
            .exec();

        res.status(200).json(gigs);
    } catch (error) {
        console.error("Error in getGigs:", error);
        next(error);
    }
};