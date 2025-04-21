import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import SendIcon from "@mui/icons-material/Send";
import CloseIcon from "@mui/icons-material/Close";
import "./profile.scss";
import newRequst from "../utils/newRequst";
import profileupload from "../utils/profileupload";
import getCurrentUser from "../utils/getCurrentUser";
import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner";

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("info");
  const [newBlogPost, setNewBlogPost] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);
  const [ratingStats, setRatingStats] = useState([
    { stars: 5, count: 0, percentage: 0 },
    { stars: 4, count: 0, percentage: 0 },
    { stars: 3, count: 0, percentage: 0 },
    { stars: 2, count: 0, percentage: 0 },
    { stars: 1, count: 0, percentage: 0 },
  ]);

  const [expandedGigId, setExpandedGigId] = useState(null);
  const queryClient = useQueryClient();
  const currentUser = getCurrentUser();

  const [activeReplyPostId, setActiveReplyPostId] = useState(null);
  const [replyText, setReplyText] = useState("");

  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["profile", id],
    queryFn: () => newRequst.get(`/profile/${id}`).then((res) => res.data),
  });
  // console.log(data.user._id);
  // console.log(currentUser._id);
  useEffect(() => {
    if (data && data.rating && data.rating.reviews) {
      const calculateRatingStats = () => {
        // Get all reviews
        const allReviews = data.rating.reviews;
        const totalReviews = allReviews.length;

        if (totalReviews === 0) return;

        // Count reviews by rating
        const ratingCounts = [0, 0, 0, 0, 0]; // Index 0 = 1 star, Index 4 = 5 stars

        allReviews.forEach((review) => {
          const starRating = Math.floor(review.star);
          if (starRating >= 1 && starRating <= 5) {
            ratingCounts[starRating - 1]++;
          }
        });

        // Calculate percentages
        const ratingPercentages = ratingCounts.map(
          (count) => (count / totalReviews) * 100
        );

        // Update state with new data (in reverse order: 5 stars first)
        setRatingStats([
          {
            stars: 5,
            count: ratingCounts[4],
            percentage: ratingPercentages[4],
          },
          {
            stars: 4,
            count: ratingCounts[3],
            percentage: ratingPercentages[3],
          },
          {
            stars: 3,
            count: ratingCounts[2],
            percentage: ratingPercentages[2],
          },
          {
            stars: 2,
            count: ratingCounts[1],
            percentage: ratingPercentages[1],
          },
          {
            stars: 1,
            count: ratingCounts[0],
            percentage: ratingPercentages[0],
          },
        ]);
      };

      calculateRatingStats();
    }
  }, [data]);

  if (isLoading) return <div><LoadingSpinner/></div>;
  if (error) return <div>Something went wrong!</div>;

  const { user, profile, gigs, blogs } = data;

  // Validate rating to ensure it's a number between 0 and 5
  const rawRating = data.rating?.average || 0;
  const validRating = isNaN(rawRating)
    ? 0
    : Math.max(0, Math.min(parseFloat(rawRating), 5));
  const totalReviews = data.rating?.total || 0;

  // Only show blog tab if the user is a seller
  const showSellerFeatures = user.isSeller;

  const handleVote = async (blogId, type) => {
    try {
      await newRequst.post(`/profile/blog/${blogId}/vote`, { type });
      queryClient.invalidateQueries(["profile", id]);
    } catch (err) {
      console.error("Error voting:", err);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);

      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newBlogPost.trim()) return;

    try {
      setIsUploading(true);
      let imageUrl = null;

      if (imageFile) {
        imageUrl = await profileupload(imageFile); // Frontend upload only
      }

      await newRequst.post("/profile/blog", {
        content: newBlogPost,
        image: imageUrl, // Send URL to backend
      });

      // Reset form
      setNewBlogPost("");
      setImageFile(null);
      setImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      queryClient.invalidateQueries(["profile", id]);
    } catch (err) {
      console.error("Error creating post:", err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await newRequst.delete(`/profile/blog/${postId}`);
      alert("Post deleted successfully!");
      queryClient.invalidateQueries(["profile", id]);
    } catch (err) {
      console.error("Error deleting post:", err);
      alert("Failed to delete post. Please try again.");
    }
  };
  const toggleGigDetails = (gigId, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    setExpandedGigId(expandedGigId === gigId ? null : gigId);
  };

  const handleContact = async () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }

    // Check if current user is the profile owner
    if (currentUser._id === id) {
      alert("You cannot message yourself!");
      return;
    }

    const sellerId = id; // The profile owner is considered the seller
    const buyerId = currentUser._id;
    const conversationId = sellerId + buyerId;

    try {
      // First try to find an existing conversation
      const res = await newRequst.get(
        `/conversations/single/${conversationId}`
      );

      if (res.data && res.data.id) {
        navigate(`/message/${res.data.id}`, {
          state: {
            otherUserName: user.username,
            otherUserId: id,
          },
        });
      } else {
        console.error("Conversation ID is missing in the response.");
      }
    } catch (error) {
      // If no conversation exists, create a new one
      if (error.response && error.response.status === 404) {
        try {
          const res = await newRequst.post(`/conversations/`, {
            to: sellerId,
          });

          if (res.data && res.data.id) {
            navigate(`/message/${res.data.id}`, {
              state: {
                otherUserName: user.username,
                otherUserId: id,
              },
            });
          } else {
            console.error("New conversation ID is missing in the response.");
          }
        } catch (postError) {
          console.error("Error creating conversation:", postError);
        }
      } else {
        console.error("Error fetching conversation:", error);
      }
    }
  };

  // Function to open/close the reply section
  const toggleReplySection = (blogId) => {
    setActiveReplyPostId(activeReplyPostId === blogId ? null : blogId);
    setReplyText(""); // Clear reply text when opening/closing
  };

  // Function to handle reply submission
  const handleCreateReply = async (blogId) => {
    if (!replyText.trim()) return;

    try {
      const response = await newRequst.post(`/profile/blog/${blogId}/replies`, {
        text: replyText,
      });
      
      if (response.data) {
        setReplyText("");
        setActiveReplyPostId(null);
        queryClient.invalidateQueries(["profile", id]);
      }
      
    } catch (err) {
      // Only show error alert if the query invalidation fails
      if (!err.response || err.response.status !== 201) {
        console.error("Error posting reply:", err);
        alert("Failed to post reply. Please try again.");
      } else {
      
        setReplyText("");
        setActiveReplyPostId(null);
        queryClient.invalidateQueries(["profile", id]);
      }
    }
  };

  // Check if the currently logged-in user is viewing their own profile
  const isOwnProfile = currentUser?._id === id;

  // --- Modal Handlers --- 
  const openImageModal = () => {
      if (user?.img) { // Only open if there's an image
          setIsImageModalOpen(true);
      }
  };

  const closeImageModal = () => {
      setIsImageModalOpen(false);
  };
  // ----------------------

  // console.log(data.user._id);
  // console.log(currentUser._id);
  return (
    <div className="profile">
      {/* Cover Photo */}
      <div className="cover-photo">
        <img src={profile?.coverPhoto || "/img/cover-image.jpg"} alt="Cover" />
      </div>

      {/* Profile Info */}
      <div className="profile-info">
        <div className="profile-pic" onClick={openImageModal} style={{ cursor: user?.img ? 'pointer' : 'default' }}>
          <img src={user?.img || "/img/default-avatar.png"} alt="Profile" />
        </div>

        <div className="tabs">
          <button
            className={activeTab === "info" ? "active" : ""}
            onClick={() => setActiveTab("info")}
          >
            Information
          </button>
          {showSellerFeatures && (
            <button
              className={activeTab === "blog" ? "active" : ""}
              onClick={() => setActiveTab("blog")}
            >
              Blog
            </button>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="content">
        {activeTab === "info" ? (
          <div className="info-content">
            <div className="about-me">
              <div className="about-me-header">
                <h2>About Me</h2>
                {/* Show Edit Profile Button only on own profile */}
                {isOwnProfile && (
                  <Link
                    to={`/profile/edit/${currentUser._id}`}
                    className="edit-profile-button"
                  >
                    Edit Profile
                  </Link>
                )}
              </div>
              <div className="info-grid">
                <div className="info-item">
                  <span>Name</span>
                  <span>{user.username}</span>
                </div>
                <div className="info-item">
                  <span>Country</span>
                  <span>{user.country}</span>
                </div>
                <div className="info-item">
                  <span>Email</span>
                  <span>{user.email}</span>
                </div>
                <div className="info-item">
                  <span>Member Since</span>
                  <span>{new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="info-item">
                  <span>Status</span>
                  <span className={`status ${profile.status}`}>
                    {profile.status}
                  </span>
                </div>
                {user.isSeller && (
                  <div className="info-item">
                    <span>Seller Status</span>
                    <span className="status seller">Seller</span>
                  </div>
                )}
              </div>
              <p className="description">{user.desc}</p>
              {currentUser && currentUser._id !== id ? (
                <button className="message-btn" onClick={handleContact}>
                  <i className="far fa-envelope"></i> Message Me
                </button>
              ) : currentUser && currentUser._id === id ? (
                <span className="self-profile-note">This is your profile</span>
              ) : (
                <button
                  className="message-btn"
                  onClick={() => navigate("/login")}
                >
                  <i className="far fa-envelope"></i> Login to Message
                </button>
              )}
            </div>

            {showSellerFeatures && (
              <>
                <div className="rating-section">
                  <h2>Rating Breakdown</h2>
                  <div className="rating-summary">
                    <div className="average-rating">
                      <span className="rating-number">{validRating}</span>
                      <div className="rating-stars">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <i
                            key={star}
                            className={`fas fa-star ${
                              star <= validRating ? "filled" : ""
                            }`}
                          ></i>
                        ))}
                      </div>
                      <span className="total-reviews">
                        {totalReviews} reviews
                      </span>
                    </div>

                    <div className="rating-bars">
                      {ratingStats.map((stat) => (
                        <div key={stat.stars} className="rating-bar-container">
                          <div className="rating-label">
                            <span>{stat.stars}</span>
                            <i className="fas fa-star"></i>
                          </div>
                          <div className="rating-bar-wrapper">
                            <div
                              className="rating-bar"
                              style={{ width: `${stat.percentage}%` }}
                            ></div>
                          </div>
                          <div className="rating-count">{stat.count}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="gigs-section">
                  <h2>My Gigs</h2>
                  {gigs && gigs.length > 0 ? (
                    <div className="gigs-grid">
                      {gigs.map((gig) => (
                        <div key={gig._id} className="gig-card">
                          <Link to={`/gig/${gig._id}`}>
                            <img
                              src={gig.cover || "/img/gig-placeholder.jpg"}
                              alt={gig.title}
                            />
                          </Link>
                          <h3>
                            {gig.title}
                            <button
                              className="expand-button"
                              onClick={(e) => toggleGigDetails(gig._id, e)}
                            >
                              <i
                                className={`fas fa-${
                                  expandedGigId === gig._id ? "minus" : "plus"
                                }`}
                              ></i>
                            </button>
                          </h3>

                          {expandedGigId === gig._id && (
                            <div className="gig-details-popup">
                              <p>
                                {gig.shortTitle?.substring(0, 100) ||
                                  gig.desc?.substring(0, 100) ||
                                  "No description available"}
                                ...
                              </p>
                              <p>
                                <strong>Price:</strong> ${gig.price}
                              </p>
                              <Link to={`/gig/${gig._id}`}>Go to this Gig</Link>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-gigs">
                      <p>No gigs available yet</p>
                      {currentUser && currentUser._id === id && (
                        <Link to="/add" className="add-gig-btn">
                          <i className="fas fa-plus"></i> Create Your First Gig
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}

            <div className="contact-section">
              <h2>Contact Me</h2>
              <div className="social-links">
                <a
                  href={profile?.socialLinks?.facebook || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fab fa-facebook-f"></i>
                </a>
                <a
                  href={profile?.socialLinks?.instagram || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fab fa-instagram"></i>
                </a>
                <a
                  href={profile?.socialLinks?.linkedin || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fab fa-linkedin-in"></i>
                </a>
              </div>
              <a href={`mailto:${user.email}`} className="email-link">
                {user.email}
              </a>
            </div>
          </div>
        ) : showSellerFeatures && activeTab === "blog" ? (
          <div className="blog-content">
            {currentUser?._id === id && (
              <div className="create-post">
                <form onSubmit={handleCreatePost} className="create-post-form">
                  <textarea
                    value={newBlogPost}
                    onChange={(e) => setNewBlogPost(e.target.value)}
                    placeholder="What's on your mind?"
                  />
                  <div className="post-actions">
                    <div className="image-upload">
                      <input
                        type="file"
                        id="imageUpload"
                        accept="image/*"
                        onChange={handleImageChange}
                        ref={fileInputRef}
                        className="file-input"
                      />
                      <label htmlFor="imageUpload" className="upload-label">
                        <i className="fas fa-image"></i>
                      </label>
                      {imagePreview && (
                        <div className="image-preview-container">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="image-preview"
                          />
                          <button
                            type="button"
                            className="remove-image"
                            onClick={handleRemoveImage}
                          >
                            <i className="fas fa-times"></i>
                          </button>
                        </div>
                      )}
                    </div>
                    <button type="submit" disabled={isUploading}>
                      {isUploading ? "Uploading..." : "Post"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="blog-posts">
              {blogs && blogs.length > 0 ? (
                blogs.map((blog) => (
                  <div key={blog._id} className="blog-post">
                    {currentUser &&
                      data?.user?._id &&
                      String(currentUser._id) === String(data.user._id) && (
                        <i
                          className="fas fa-trash-alt delete-icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeletePost(blog._id);
                          }}
                          style={{
                            position: "absolute",
                            top: "10px",
                            right: "10px",
                            color: "red",
                            fontSize: "18px",
                            cursor: "pointer",
                            zIndex: 10,
                          }}
                        />
                      )}
                    <div className="post-header">
                      <img
                        src={blog.userId.img || "/img/default-avatar.png"}
                        alt={blog.userId.username}
                      />
                      <div className="post-info">
                        <Link
                          to={`/profile/${blog.userId._id}`}
                          className="username-link"
                        >
                          <h3>{blog.userId.username}</h3>
                        </Link>
                        <span>
                          {new Date(blog.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <p>{blog.content}</p>

                    {blog.image && (
                      <div className="post-image-container">
                        <img
                          src={blog.image}
                          alt="Post"
                          className="post-image"
                        />
                      </div>
                    )}

                    <div className="post-actions">
                      <button onClick={() => handleVote(blog._id, "upvote")}>
                        <i className="fas fa-arrow-up"></i>
                        {blog.votes.upvotes.length}
                      </button>
                      <button onClick={() => handleVote(blog._id, "downvote")}>
                        <i className="fas fa-arrow-down"></i>
                        {blog.votes.downvotes.length}
                      </button>
                      <button
                        className="reply-btn"
                        onClick={() => toggleReplySection(blog._id)}
                      >
                        <i className="fas fa-reply"></i>(
                        {blog.comments?.length || 0})
                      </button>
                    </div>

                    {activeReplyPostId === blog._id && (
                      <div className="reply-section">
                        <div className="reply-input-area">
                          <textarea
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write a comment..."
                          />
                          <button
                            onClick={() => handleCreateReply(blog._id)}
                            title="Post Comment"
                          >
                            <SendIcon fontSize="inherit" />
                          </button>
                          <button
                            className="cancel-reply-btn"
                            onClick={() => toggleReplySection(blog._id)}
                            title="Cancel"
                          >
                            <CloseIcon fontSize="inherit" />
                          </button>
                        </div>
                        <div className="existing-replies">
                          <h4>Comments</h4>
                          {blog.comments && blog.comments.length > 0 ? (
                            blog.comments.map((comment, index) => (
                              <div key={comment._id || index} className="reply">
                                <div className="reply-header">
                                  <img
                                    src={
                                      comment.userId?.img ||
                                      "/img/default-avatar.png"
                                    }
                                    alt={comment.userId?.username}
                                  />
                                  <div className="reply-info">
                                    <Link
                                      to={`/profile/${comment.userId?._id}`}
                                      className="username-link"
                                    >
                                      <strong>
                                        {comment.userId?.username || "User"}
                                      </strong>
                                    </Link>
                                    <span>
                                      {new Date(
                                        comment.createdAt
                                      ).toLocaleString()}
                                    </span>
                                  </div>
                                </div>
                                <p>{comment.content}</p>
                              </div>
                            ))
                          ) : (
                            <p>No comments yet.</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="no-posts">
                  <p>No posts yet,Visit again!</p>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>

      {/* --- Image Modal --- */}
      {isImageModalOpen && (
        <div className="image-modal-overlay" onClick={closeImageModal}>
          <div className="image-modal-content" onClick={(e) => e.stopPropagation()}> {/* Prevent closing when clicking image */} 
            <img src={user?.img} alt="Profile - Large View" />
            <button className="close-modal-button" onClick={closeImageModal}>&times;</button>
          </div>
        </div>
      )}
      {/* ------------------- */}
    </div>
  );
};

export default Profile;
