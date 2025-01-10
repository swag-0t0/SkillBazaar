import createError from "../utils/createError.js"
import Order from "../models/order.model.js"
import Gig from "../models/gig.model.js"


export const createOrder = async (req, res, next) => {
    try {
        const gig = await Gig.findById(req.params.gigId)
        if (!gig) {
            return next(createError(404, "Gig not found"));
        }

        const newOrder = new Order({
            gigId: gig._id,
            img: gig.cover,
            title: gig.title,
            buyerId: req.userId,            //userId of whom create orders
            sellerId: gig.userId,        //jar gig tar userId
            price: gig.price,
            payment_intent: "Temporary"
        })

        await newOrder.save();
        res.status(200).send("Successfull!")

    } catch (error) {
        next(error)
    }
}
export const getOrder = async (req, res, next) => {
    try {
      const orders = await Order.find({
        ...(req.isSeller ? { sellerId: req.userId } : { buyerId: req.userId }),
        isCompleted: true,
      });
  
      res.status(200).send(orders);
    } catch (err) {
      next(err);
    }
  };
  export const getPopularCategories = async (req, res, next) => {
    try {
      // Aggregating to find the most ordered gigs
      const mostOrderedGigs = await Order.aggregate([
        { $group: { _id: "$gigId", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 4 }
      ]).exec();
  
      const gigIds = mostOrderedGigs.map(order => order._id);
      const gigs = await Gig.find({ _id: { $in: gigIds } });
  
      const categories = gigs.map(gig => gig.catagory);
  
      // Ensure the categories are unique
      const uniqueCategories = [...new Set(categories)];
  
      res.status(200).json(uniqueCategories);
    } catch (err) {
      next(err);
    }
  };
  // export const getPopularGigs = async (req, res, next) => {
  //   try {
  //     // Aggregating to find the most ordered gigs
  //     const mostOrderedGigs = await Order.aggregate([
  //       { $group: { _id: "$gigId", count: { $sum: 1 } } }, // Count orders per gig
  //       { $sort: { count: -1 } }, // Sort by most orders
  //       { $limit: 10 } // Limit to top 10 gigs
  //     ]).exec();
  
  //     const gigIds = mostOrderedGigs.map(order => order._id); // Get gig IDs of most ordered gigs
  //     const gigs = await Gig.find({ _id: { $in: gigIds } }); // Fetch the gigs by IDs
  
  //     res.status(200).json(gigs); // Return the most ordered gigs
  //   } catch (err) {
  //     next(err);
  //   }
  // };
  