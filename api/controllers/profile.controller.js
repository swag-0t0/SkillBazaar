import User from "../models/user.model.js";
import Profile from "../models/profile.model.js";
import Blog from "../models/blog.model.js";
import Gig from "../models/gig.model.js";
import Review from "../models/review.model.js";
import createError from "../utils/createError.js";
import uploadImage from "../../client/src/pages/utils/upload.js";

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(createError(404, "User not found"));

    let profile = await Profile.findOne({ userId: user._id });
    if (!profile) {
      profile = await Profile.create({ userId: user._id });
    }

    // Fetch gigs with populated reviews
    const gigs = await Gig.find({ userId: user._id });
    
    // Fetch all reviews for the user's gigs
    const gigIds = gigs.map(gig => gig._id);
    const reviews = await Review.find({ gigId: { $in: gigIds } })
      .populate('userId', 'username img');
      
    // Attach reviews to their respective gigs
    const gigsWithReviews = gigs.map(gig => {
      const gigReviews = reviews.filter(review => 
        review.gigId.toString() === gig._id.toString()
      );
      return {
        ...gig._doc,
        reviews: gigReviews
      };
    });

    const blogs = await Blog.find({ userId: user._id })
      .populate('userId', 'username img')
      .sort({ createdAt: -1 });

    // Calculate average rating
    let totalRating = 0;
    let ratingCount = 0;
    
    reviews.forEach(review => {
      totalRating += review.star;
      ratingCount++;
    });
    
    let rawAverageRating = ratingCount > 0 ? (totalRating / ratingCount) : 0;
    // Apply validation to ensure the rating is a valid number between 0 and 5
    const validRating = isNaN(rawAverageRating) ? 0 : Math.max(0, Math.min(rawAverageRating, 5));
    
    // Count reviews by rating for statistics
    const ratingStats = [0, 0, 0, 0, 0]; // Index 0 = 1 star, Index 4 = 5 stars
    reviews.forEach(review => {
      const starRating = Math.floor(review.star);
      if (starRating >= 1 && starRating <= 5) {
        ratingStats[starRating - 1]++;
      }
    });

    res.status(200).json({
      user,
      profile,
      gigs: gigsWithReviews,
      blogs,
      rating: {
        average: validRating.toFixed(1),
        total: ratingCount,
        reviews: reviews,
        stats: ratingStats
      }
    });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.userId });
    if (!profile) return next(createError(404, "Profile not found"));

    const updatedProfile = await Profile.findByIdAndUpdate(
      profile._id,
      { $set: req.body },
      { new: true }
    );

    res.status(200).json(updatedProfile);
  } catch (err) {
    next(err);
  }
};

export const createBlogPost = async (req, res, next) => {
  try {
    let imageUrl = '';
    
    
    if (req.body.image) {
      try {
        imageUrl = await uploadImage(req.body.image);
      } catch (uploadError) {
        console.error("Image upload error", uploadError);
        return next(createError(400, "Uploading failed"));
      }
    }
    
   
    const newBlog = new Blog({
      userId: req.userId,
      content: req.body.content,
      image: imageUrl
    });
    
    const savedBlog = await newBlog.save();
    
    //await savedBlog.populate("userId", "username img");

    const populatedBlog = await Blog.findById(savedBlog._id)
      .populate('userId', 'username img');
      
    res.status(201).json(populatedBlog);
  } catch (err) {
    console.error("blog post create error", err);
    next(err);
  }
};

export const voteBlogPost = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return next(createError(404, "Blog post not found"));

    const voteType = req.body.type; // 'upvote' or 'downvote'
    const userId = req.userId;

    if (voteType === 'upvote') {
      if (!blog.votes.upvotes.includes(userId)) {
        blog.votes.upvotes.push(userId);
        blog.votes.downvotes = blog.votes.downvotes.filter(id => id.toString() !== userId);
      }
    } else {
      if (!blog.votes.downvotes.includes(userId)) {
        blog.votes.downvotes.push(userId);
        blog.votes.upvotes = blog.votes.upvotes.filter(id => id.toString() !== userId);
      }
    }

    await blog.save();
    res.status(200).json(blog);
  } catch (err) {
    next(err);
  }
}; 