import createError from "../utils/createError.js";
import Conversation from "../models/conversation.model.js";

export const createConversation = async (req, res, next) => {
    console.log("Request Body",req.body)
    if(!req.body.to){
        return next(createError(400,"Missing to"))
    }
    const newConversation = new Conversation({
        id: req.isSeller ? req.userId + req.body.to : req.body.to + req.userId,
        sellerId: req.isSeller ? req.userId : req.body.to,
        buyerId: req.isSeller ? req.body.to : req.userId, // Fixed buyerId case
        readBySeller: req.isSeller,
        readByBuyer: !req.isSeller,
    });

  //  console.log("Creating Conversation:", newConversation);

    try {
        const savedConversation = await newConversation.save();
      //  console.log("Saved Conversation:", savedConversation);
        res.status(201).send(savedConversation);
    } catch (error) {
        console.error("Error Saving Conversation:", error);
        next(error);
    }
};

export const getConversations = async (req, res, next) => {
    try {
        const conversations = await Conversation.find(
            req.isSeller ? { sellerId: req.userId } : { buyerId: req.userId }
        );
        res.status(200).send(conversations); // Added response
    } catch (error) {
        next(error);
    }
};

export const getSingleConversation = async (req, res, next) => {
    try {
        const conversation = await Conversation.findOne({ id: req.params.id });
        if(!conversation) return next(createError(404,"Not Found!"))
        res.status(200).send(conversation);
    } catch (error) {
        next(error);
    }
};

export const updateConversation = async (req, res, next) => {
    try {
        const updatedConversation = await Conversation.findOneAndUpdate(
            { id: req.params.id },
            {
                $set: {
                    ...(req.isSeller ?
                        { readBySeller: true } :
                        { readByBuyer: true }
                    )
                },
            },
            { new: true }
        );

        res.status(200).send(updatedConversation);
    } catch (error) {
        next(error);
    }
};
