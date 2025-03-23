import Gig from "../models/gig.model.js"
import jwt from "jsonwebtoken"
import createError from "../utils/createError.js"


export const createGig = async (req, res, next) => {
    console.log("createGig function triggered"); // Log when the function is called
  
    if (!req.isSeller) {
      console.log("Unauthorized attempt: User is not a seller");
      return next(createError(403, "Only Sellers are able to create a Gig"));
    }
  
    const newGig = new Gig({
      userId: req.userId, // coming from JWT
      ...req.body,
    });
  
    try {
      console.log("Saving gig to database:", newGig); // Log the gig details before saving
      const savedGig = await newGig.save();
      console.log("Gig successfully saved:", savedGig); // Log the saved gig
      res.status(201).json(savedGig);
    } catch (err) {
      console.error("Error while saving gig:", err); // Log any error that occurs
      next(err);
    }
  };

  
export const deleteGig = async(req,res, next)=>{

   try {
    //console.log(`Attempting to delete gig with id: ${req.params.id}`);
     const gig = await Gig.findById(req.params.id);
     //if(gig.userId !== req.id)  return next(createError(403,"You cann't delete!"))
 
      await Gig.findByIdAndDelete(req.params.id)
      res.status(200).send("Gig Deleted Successfully!")
   } catch (error) {
    next(error)
   }   
}

export const getGig = async(req,res, next)=>{
try {
    const gig = await Gig.findById(req.params.id)
    if(!gig) next(createError(404,"Gig not found!"))
        res.status(200).send(gig)
} catch (error) {
    next(error)
}

}
export const getGigs = async (req, res, next) => {
    const q = req.query;
    console.log("Received sort parameter:", q); // Debug log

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
        console.log("Applied filters:", filters);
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

        console.log("Applied sort query:", sortQuery);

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