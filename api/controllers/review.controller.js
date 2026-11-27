import createError from "../utils/createError.js";
import Review from "../models/review.model.js";
import Gig from "../models/gig.model.js";
import User from "../models/user.model.js";

export const createReview = async (req, res, next) => {
  try {
    const { gigId, desc, star } = req.body;
    const starNum = Number(star);

    if (!gigId || !desc || !desc.trim()) {
      return next(createError(400, "Please write a review comment."));
    }

    if (!Number.isInteger(starNum) || starNum < 1 || starNum > 5) {
      return next(createError(400, "Rating must be between 1 and 5 stars."));
    }

    const gig = await Gig.findById(gigId);
    if (!gig) return next(createError(404, "Gig not found!"));

    if (gig.userId === req.userId) {
      return next(createError(403, "You cannot review your own gig!"));
    }

    const existingReview = await Review.findOne({
      gigId,
      userId: req.userId,
    });

    if (existingReview)
      return next(
        createError(403, "You have already created a review for this gig!")
      );

    //TODO: check if the user purchased the gig using ordermodel

    const newReview = new Review({
      userId: req.userId,
      gigId,
      desc: desc.trim(),
      star: starNum,
    });

    const savedReview = await newReview.save();

    await Gig.findByIdAndUpdate(gigId, {
      $inc: { totalStars: starNum, starNumber: 1 },
    });
    res.status(201).send(savedReview);
  } catch (err) {
    next(err);
  }
};

export const getReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ gigId: req.params.gigId });
    res.status(200).send(reviews);
  } catch (err) {
    next(err);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
  } catch (err) {
    next(err);
  }
};

export const updateReviewLikes = async (req, res, next) => {
  try {
    const { reviewId } = req.params;
    const { action } = req.body;
    const userId = req.userId;

    console.log("Review data fetched");


    const review = await Review.findById(reviewId);
    if (!review) return next(createError(404, "Review not found!"));

    // Initialize arrays if they don't exist
    review.likedBy = review.likedBy || [];
    review.dislikedBy = review.dislikedBy || [];

    if (action === 'like') {
      if (review.likedBy.includes(userId)) {
        // Unlike
        review.likes = Math.max(0, review.likes - 1);
        review.likedBy = review.likedBy.filter(id => id !== userId);
      } else {
        // Like and remove from dislikes if exists
        review.likes += 1;
        review.likedBy.push(userId);
        
        if (review.dislikedBy.includes(userId)) {
          review.dislikes = Math.max(0, review.dislikes - 1);
          review.dislikedBy = review.dislikedBy.filter(id => id !== userId);
        }
      }
    } else if (action === 'dislike') {
      if (review.dislikedBy.includes(userId)) {
        // Remove dislike
        review.dislikes = Math.max(0, review.dislikes - 1);
        review.dislikedBy = review.dislikedBy.filter(id => id !== userId);
      } else {
        // Add dislike and remove from likes if exists
        review.dislikes += 1;
        review.dislikedBy.push(userId);

        if (review.likedBy.includes(userId)) {
          review.likes = Math.max(0, review.likes - 1);
          review.likedBy = review.likedBy.filter(id => id !== userId);
        }
      }
    }

    const updatedReview = await review.save();
    res.status(200).json(updatedReview);
  } catch (err) {
    console.error("Like/Dislike Error:", err);
    next(err);
  }
};

export const addReply = async (req, res, next) => {
  try {
    const { reviewId } = req.params;
    const { text } = req.body;

    const review = await Review.findById(reviewId);
    if (!review) return next(createError(404, "Review not found!"));

    // Check if user is the gig owner
    const gig = await Gig.findById(review.gigId);
    if (gig.userId !== req.userId) {
      return next(createError(403, "Only gig owner can reply to reviews!"));
    }

    review.replies.push({
      text,
      createdAt: new Date(),
    });

    const updatedReview = await review.save();
    res.status(200).send(updatedReview);
  } catch (err) {
    next(err);
  }
};

export const getLikedByUsers = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    const users = await User.find({ _id: { $in: review.likedBy } });
    res.status(200).json(users);
  } catch (err) {
    next(err);
  }
};

export const getDislikedByUsers = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    const users = await User.find({ _id: { $in: review.dislikedBy } });
    res.status(200).json(users);
  } catch (err) {
    next(err);
  }
};