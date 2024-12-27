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
        const filters = req.isSeller
            ? { sellerId: req.userId }
            : { buyerId: req.userId };

        const orders = await Order.find({
            ...filters,
            isCompleted: true,
        });

        res.status(200).send(orders);
    } catch (error) {
        next(error);
    }
};
