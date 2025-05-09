import Favourite from "../models/favourite.model.js";

export const addFavourite = async (req, res, next) => {
  try {
    const fav = await Favourite.create({ userId: req.userId, gigId: req.body.gigId });
    res.status(201).json(fav);
  } catch (err) {
    next(err);
  }
};

export const removeFavourite = async (req, res, next) => {
  try {
    await Favourite.findOneAndDelete({ userId: req.userId, gigId: req.body.gigId });
    res.status(200).json({ message: "Removed from favourites" });
  } catch (err) {
    next(err);
  }
};

export const getFavourites = async (req, res, next) => {
  try {
    const favs = await Favourite.find({ userId: req.userId }).populate("gigId");
    res.status(200).json(favs);
  } catch (err) {
    next(err);
  }
};

export const getFavouriteCount = async (req, res, next) => {
  try {
    const count = await Favourite.countDocuments({ userId: req.userId });
    res.status(200).json({ count });
  } catch (err) {
    next(err);
  }
};