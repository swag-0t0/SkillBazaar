import Gig from "../models/gig.model.js"
import jwt from "jsonwebtoken"
import createError from "../utils/createError.js"


export const createGig = async(req,res, next)=>{

    if(!req.isSeller) return next(createError(403,"Only Sellers are able to create a Gig"))
       
    const newGig = new Gig({
        userId:req.userId,      //this userId is comming from JWT
        ...req.body,
    })    

    try{
        const savedGig = await newGig.save();
        res.status(201).json(savedGig);

    }catch(err)
    {
        next(err)
    }
}
export const deleteGig = async(req,res, next)=>{

   try {
     const gig = await Gig.findById(req.params.id);
     if(gig.userId !== req.id)  return next(createError(403,"You cann't delete!"))
 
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



    const filters = {
        ...(q.userId && { userId: q.userId }),
        ...(q.category && { catagory: q.category }), // Correct spelling of 'category'
        ...((q.min || q.max) && {
            price: {
                ...(q.min && { $gte: (q.min) }),  // Use parseFloat for better precision
                ...(q.max && { $lte: (q.max) })
            }
        }),
        ...(q.search && { title: { $regex: q.search, $options: "i" } }) // Case-insensitive search
    }

    //Only the data of exact string will be shown
    // const filters = {
    //     ...(q.cat && { catagory: q.cat }),
    //     ...(q.search && { title: { $regex: `^${q.search}$`, $options: "i" } }),
    //     ...(q.min || q.max ? { price: { ...(q.min && { $gte: q.min }), ...(q.max && { $lte: q.max }) } } : {}),
    // };

    try {
        console.log("getting gigs")
        const gigs = await Gig.find(filters).sort({price: -1});
        res.status(200).json(gigs);
    } catch (error) {
        next(error);
    }
};