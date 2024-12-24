import User from "../models/user.model.js";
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