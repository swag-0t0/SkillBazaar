import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import SendIcon from "@mui/icons-material/Send";
import CloseIcon from "@mui/icons-material/Close";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import ThumbDownOutlinedIcon from "@mui/icons-material/ThumbDownOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import "./Profile.scss";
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
  const [feedFilter, setFeedFilter] = useState("all");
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
  const [modalImageUrl, setModalImageUrl] = useState(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["profile", id],
    queryFn: () => newRequst.get(`/profile/${id}`).then((res) => res.data),
  });

  useEffect(() => {
    if (data && data.rating && data.rating.reviews) {
      const allReviews = data.rating.reviews;
      const totalReviews = allReviews.length;

      if (totalReviews === 0) return;

      const ratingCounts = [0, 0, 0, 0, 0];

      allReviews.forEach((review) => {
        const starRating = Math.floor(review.star);
        if (starRating >= 1 && starRating <= 5) {
          ratingCounts[starRating - 1]++;
        }
      });

      const ratingPercentages = ratingCounts.map(
        (count) => (count / totalReviews) * 100
      );

      setRatingStats([
        { stars: 5, count: ratingCounts[4], percentage: ratingPercentages[4] },
        { stars: 4, count: ratingCounts[3], percentage: ratingPercentages[3] },
        { stars: 3, count: ratingCounts[2], percentage: ratingPercentages[2] },
        { stars: 2, count: ratingCounts[1], percentage: ratingPercentages[1] },
        { stars: 1, count: ratingCounts[0], percentage: ratingPercentages[0] },
      ]);
    }
  }, [data]);

  if (isLoading)
    return (
      <div className="profile-page-state">
        <LoadingSpinner />
      </div>
    );
  if (error)
    return (
      <div className="profile-page-state error">
        Something went wrong loading this profile.
      </div>
    );

  const { user, profile, gigs, blogs } = data;

  const rawRating = data.rating?.average || 0;
  const validRating = isNaN(rawRating)
    ? 0
    : Math.max(0, Math.min(parseFloat(rawRating), 5));
  const totalReviews = data.rating?.total || 0;
  const totalSales = Array.isArray(gigs)
    ? gigs.reduce((sum, gig) => sum + (gig.sales || 0), 0)
    : 0;

  const showSellerFeatures = user.isSeller;

  const handleVote = async (blogId, type) => {
    if (!currentUser) {
      alert("Please log in to vote on posts.");
      navigate("/login", { state: { from: `/profile/${id}` } });
      return;
    }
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
        imageUrl = await profileupload(imageFile);
      }

      await newRequst.post("/profile/blog", {
        content: newBlogPost,
        image: imageUrl,
      });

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

    if (currentUser._id === id) {
      alert("You cannot message yourself!");
      return;
    }

    const sellerId = id;
    const buyerId = currentUser._id;
    const conversationId = sellerId + buyerId;

    try {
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
      }
    } catch (err) {
      if (err.response && err.response.status === 404) {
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
          }
        } catch (postError) {
          console.error("Error creating conversation:", postError);
        }
      } else {
        console.error("Error fetching conversation:", err);
      }
    }
  };

  const toggleReplySection = (blogId) => {
    setActiveReplyPostId(activeReplyPostId === blogId ? null : blogId);
    setReplyText("");
  };

  const handleCreateReply = async (blogId) => {
    if (!currentUser) {
      alert("Please log in to comment on posts.");
      navigate("/login", { state: { from: `/profile/${id}` } });
      return;
    }
    if (!replyText.trim()) return;

    try {
      const response = await newRequst.post(`/profile/blog/${blogId}/replies`, {
        text: replyText,
      });

      if (response.data) {
        setReplyText("");
        queryClient.invalidateQueries(["profile", id]);
      }
    } catch (err) {
      if (!err.response || err.response.status !== 201) {
        console.error("Error posting reply:", err);
      } else {
        setReplyText("");
        queryClient.invalidateQueries(["profile", id]);
      }
    }
  };

  const isOwnProfile = currentUser?._id === id;

  const filteredBlogs = Array.isArray(blogs)
    ? feedFilter === "photos"
      ? blogs.filter((b) => Boolean(b.image))
      : blogs
    : [];

  return (
    <div className="profile">
      <div className="profile-shell">
        <div className="profile-header-card">
          <div className="cover-photo">
            <img
              src={profile?.coverPhoto || "/img/cover-image.jpg"}
              alt="Cover"
            />
            <div className="cover-scrim" />
          </div>

          <div className="profile-info">
            <div className="identity-group">
              <div
                className="profile-pic"
                onClick={() => user?.img && setModalImageUrl(user.img)}
                style={{ cursor: user?.img ? "pointer" : "default" }}
              >
                <img src={user?.img || "/img/person.jpg"} alt="Profile" />
              </div>

              <div className="identity-meta">
                <div className="name-row">
                  <h1>{user.username}</h1>
                  {user.isSeller && (
                    <span className="seller-pill">Seller</span>
                  )}
                  {profile?.status && (
                    <span className={`status-pill ${profile.status}`}>
                      {profile.status}
                    </span>
                  )}
                </div>
                <p className="country-text">
                  {user.country || "Bangladesh"} · Member since{" "}
                  {new Date(user.createdAt).toLocaleDateString()}
                </p>

                {showSellerFeatures && (
                  <div className="header-quick-stats">
                    <span>
                      <strong>★ {validRating.toFixed(1)}</strong> ({totalReviews}{" "}
                      {totalReviews === 1 ? "review" : "reviews"})
                    </span>
                    <span className="stat-dot">·</span>
                    <span>
                      <strong>{gigs?.length || 0}</strong>{" "}
                      {(gigs?.length || 0) === 1 ? "gig" : "gigs"}
                    </span>
                    <span className="stat-dot">·</span>
                    <span>
                      <strong>{totalSales}</strong>{" "}
                      {totalSales === 1 ? "sale" : "sales"}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="header-cta-group">
              {isOwnProfile ? (
                <Link
                  to={`/profile/edit/${currentUser._id}`}
                  className="edit-profile-button"
                >
                  Edit Profile
                </Link>
              ) : currentUser ? (
                <button className="message-btn" onClick={handleContact}>
                  <i className="far fa-envelope" /> Message
                </button>
              ) : (
                <button
                  className="message-btn"
                  onClick={() => navigate("/login")}
                >
                  <i className="far fa-envelope" /> Login to Message
                </button>
              )}
            </div>
          </div>

          <div className="profile-tabs-bar">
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
                  Feed &amp; Updates ({blogs?.length || 0})
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="content">
          {activeTab === "info" ? (
            <div className="info-content">
              <div className="about-me">
                <div className="about-me-header">
                  <h2>About Me</h2>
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
                    <span>{user.country || "—"}</span>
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
                      <span className="status seller">Verified Seller</span>
                    </div>
                  )}
                </div>

                {user.desc && <p className="description">{user.desc}</p>}

                <div className="about-actions">
                  {currentUser && currentUser._id !== id ? (
                    <button className="message-btn" onClick={handleContact}>
                      <i className="far fa-envelope" /> Message Me
                    </button>
                  ) : currentUser && currentUser._id === id ? (
                    <span className="self-profile-note">
                      This is your public profile
                    </span>
                  ) : (
                    <button
                      className="message-btn"
                      onClick={() => navigate("/login")}
                    >
                      <i className="far fa-envelope" /> Login to Message
                    </button>
                  )}
                </div>
              </div>

              {showSellerFeatures && (
                <>
                  <div className="rating-section">
                    <h2>Rating Breakdown</h2>
                    <div className="rating-summary">
                      <div className="average-rating">
                        <span className="rating-number">
                          {validRating.toFixed(1)}
                        </span>
                        <div className="rating-stars">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <i
                              key={star}
                              className={`fas fa-star ${
                                star <= validRating ? "filled" : ""
                              }`}
                            />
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
                              <i className="fas fa-star" />
                            </div>
                            <div className="rating-bar-wrapper">
                              <div
                                className="rating-bar"
                                style={{ width: `${stat.percentage}%` }}
                              />
                            </div>
                            <div className="rating-count">{stat.count}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {data.rating?.reviews?.length > 0 && (
                      <div className="recent-reviews-strip">
                        <h3>Recent Client Feedback</h3>
                        <div className="recent-reviews-grid">
                          {data.rating.reviews.slice(0, 3).map((rev) => (
                            <div key={rev._id} className="mini-review-card">
                              <div className="mini-review-top">
                                <div className="mini-reviewer">
                                  <img
                                    src={rev.userId?.img || "/img/person.jpg"}
                                    alt={rev.userId?.username || "Buyer"}
                                  />
                                  <span>{rev.userId?.username || "Buyer"}</span>
                                </div>
                                <span className="mini-star">★ {rev.star}</span>
                              </div>
                              <p>{rev.desc}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="gigs-section">
                    <div className="gigs-section-head">
                      <h2>Published Gigs</h2>
                      {isOwnProfile && (
                        <Link to="/add" className="add-gig-btn-sm">
                          <i className="fas fa-plus" /> Add New Gig
                        </Link>
                      )}
                    </div>

                    {gigs && gigs.length > 0 ? (
                      <div className="gigs-grid">
                        {gigs.map((gig) => (
                          <div key={gig._id} className="gig-card">
                            <Link to={`/gig/${gig._id}`} className="gig-thumb-link">
                              <img
                                src={gig.cover || "/img/cover-image.jpg"}
                                alt={gig.title}
                              />
                              <span className="gig-cat-tag">{gig.catagory}</span>
                            </Link>
                            <div className="gig-card-body">
                              <div className="gig-title-row">
                                <Link to={`/gig/${gig._id}`} className="link">
                                  <h3>{gig.title}</h3>
                                </Link>
                                <button
                                  type="button"
                                  className="expand-button"
                                  onClick={(e) => toggleGigDetails(gig._id, e)}
                                  aria-label="Toggle gig details"
                                >
                                  <i
                                    className={`fas fa-${
                                      expandedGigId === gig._id
                                        ? "minus"
                                        : "plus"
                                    }`}
                                  />
                                </button>
                              </div>

                              <div className="gig-card-meta">
                                <span className="gig-price">
                                  &#x09F3;{gig.price}
                                </span>
                                <span className="gig-sales">
                                  {gig.sales || 0} sales · {gig.deliveryTime}d
                                </span>
                              </div>
                            </div>

                            {expandedGigId === gig._id && (
                              <div className="gig-details-popup">
                                <p>
                                  {gig.shortDesc ||
                                    gig.desc?.substring(0, 120) ||
                                    "No description available"}
                                </p>
                                <Link to={`/gig/${gig._id}`}>
                                  Open Gig Page
                                </Link>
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
                            <i className="fas fa-plus" /> Create Your First Gig
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}

              <div className="contact-section">
                <h2>Contact &amp; Social</h2>
                <div className="social-links">
                  <a
                    href={profile?.socialLinks?.facebook || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                  >
                    <i className="fab fa-facebook-f" />
                  </a>
                  <a
                    href={profile?.socialLinks?.instagram || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                  >
                    <i className="fab fa-instagram" />
                  </a>
                  <a
                    href={profile?.socialLinks?.linkedin || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                  >
                    <i className="fab fa-linkedin-in" />
                  </a>
                </div>
                <a href={`mailto:${user.email}`} className="email-link">
                  {user.email}
                </a>
              </div>
            </div>
          ) : showSellerFeatures && activeTab === "blog" ? (
            <div className="blog-feed-layout">
              <div className="blog-content">
                {currentUser?._id === id && (
                  <div className="create-post">
                    <form
                      onSubmit={handleCreatePost}
                      className="create-post-form"
                    >
                      <div className="composer-top">
                        <img
                          src={user?.img || "/img/person.jpg"}
                          alt={user.username}
                          className="composer-avatar"
                        />
                        <textarea
                          value={newBlogPost}
                          onChange={(e) => setNewBlogPost(e.target.value)}
                          placeholder={`What's new in your studio, ${user.username}? Share a work-in-progress, tip, or update...`}
                        />
                      </div>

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
                            aria-label="Remove attachment"
                          >
                            <i className="fas fa-times" />
                          </button>
                        </div>
                      )}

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
                            <AddPhotoAlternateOutlinedIcon fontSize="small" />
                            <span>Add Photo</span>
                          </label>
                        </div>
                        <button
                          type="submit"
                          disabled={isUploading || !newBlogPost.trim()}
                        >
                          {isUploading ? "Posting..." : "Publish Post"}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="feed-toolbar">
                  <div className="feed-count">
                    <strong>{filteredBlogs.length}</strong>{" "}
                    {filteredBlogs.length === 1 ? "post" : "posts"}
                  </div>
                  <div className="feed-filter-pills">
                    <button
                      type="button"
                      className={feedFilter === "all" ? "active" : ""}
                      onClick={() => setFeedFilter("all")}
                    >
                      All Updates
                    </button>
                    <button
                      type="button"
                      className={feedFilter === "photos" ? "active" : ""}
                      onClick={() => setFeedFilter("photos")}
                    >
                      With Photos
                    </button>
                  </div>
                </div>

                <div className="blog-posts">
                  {filteredBlogs.length > 0 ? (
                    filteredBlogs.map((blog) => {
                      const hasUpvoted = blog.votes?.upvotes?.some(
                        (uid) => String(uid) === String(currentUser?._id)
                      );
                      const hasDownvoted = blog.votes?.downvotes?.some(
                        (uid) => String(uid) === String(currentUser?._id)
                      );
                      const isReplyOpen = activeReplyPostId === blog._id;

                      return (
                        <article key={blog._id} className="blog-post">
                          {currentUser &&
                            data?.user?._id &&
                            String(currentUser._id) ===
                              String(data.user._id) && (
                              <button
                                type="button"
                                className="delete-icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeletePost(blog._id);
                                }}
                                title="Delete post"
                                aria-label="Delete post"
                              >
                                <DeleteOutlineIcon fontSize="small" />
                              </button>
                            )}

                          <div className="post-header">
                            <img
                              src={blog.userId?.img || "/img/person.jpg"}
                              alt={blog.userId?.username}
                            />
                            <div className="post-info">
                              <Link
                                to={`/profile/${blog.userId?._id}`}
                                className="username-link"
                              >
                                <h3>{blog.userId?.username}</h3>
                              </Link>
                              <span
                                title={new Date(blog.createdAt).toLocaleString()}
                              >
                                {moment(blog.createdAt).fromNow()}
                              </span>
                            </div>
                          </div>

                          <p className="post-body">{blog.content}</p>

                          {blog.image && (
                            <div
                              className="post-image-container"
                              onClick={() => setModalImageUrl(blog.image)}
                              style={{ cursor: "zoom-in" }}
                            >
                              <img
                                src={blog.image}
                                alt="Post"
                                className="post-image"
                              />
                            </div>
                          )}

                          <div className="post-actions">
                            <button
                              type="button"
                              className={hasUpvoted ? "active-up" : ""}
                              onClick={() => handleVote(blog._id, "upvote")}
                            >
                              <ThumbUpOutlinedIcon sx={{ fontSize: 16 }} />
                              <span>{blog.votes?.upvotes?.length || 0}</span>
                            </button>
                            <button
                              type="button"
                              className={hasDownvoted ? "active-down" : ""}
                              onClick={() => handleVote(blog._id, "downvote")}
                            >
                              <ThumbDownOutlinedIcon sx={{ fontSize: 16 }} />
                              <span>{blog.votes?.downvotes?.length || 0}</span>
                            </button>
                            <button
                              type="button"
                              className={`reply-btn ${
                                isReplyOpen ? "active-reply" : ""
                              }`}
                              onClick={() => toggleReplySection(blog._id)}
                            >
                              <ChatBubbleOutlineIcon sx={{ fontSize: 16 }} />
                              <span>
                                {blog.comments?.length || 0}{" "}
                                {blog.comments?.length === 1
                                  ? "Comment"
                                  : "Comments"}
                              </span>
                            </button>
                          </div>

                          {isReplyOpen && (
                            <div className="reply-section">
                              <div className="reply-input-area">
                                <textarea
                                  value={replyText}
                                  onChange={(e) => setReplyText(e.target.value)}
                                  placeholder="Write a comment..."
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.shiftKey) {
                                      e.preventDefault();
                                      handleCreateReply(blog._id);
                                    }
                                  }}
                                />
                                <button
                                  type="button"
                                  onClick={() => handleCreateReply(blog._id)}
                                  title="Post Comment"
                                  disabled={!replyText.trim()}
                                >
                                  <SendIcon fontSize="inherit" />
                                </button>
                                <button
                                  type="button"
                                  className="cancel-reply-btn"
                                  onClick={() => toggleReplySection(blog._id)}
                                  title="Close"
                                >
                                  <CloseIcon fontSize="inherit" />
                                </button>
                              </div>

                              <div className="existing-replies">
                                {blog.comments && blog.comments.length > 0 ? (
                                  blog.comments.map((comment, index) => (
                                    <div
                                      key={comment._id || index}
                                      className="reply"
                                    >
                                      <div className="reply-header">
                                        <img
                                          src={
                                            comment.userId?.img ||
                                            "/img/person.jpg"
                                          }
                                          alt={comment.userId?.username}
                                        />
                                        <div className="reply-bubble">
                                          <div className="reply-info">
                                            <Link
                                              to={`/profile/${comment.userId?._id}`}
                                              className="username-link"
                                            >
                                              <strong>
                                                {comment.userId?.username ||
                                                  "User"}
                                              </strong>
                                            </Link>
                                            <span>
                                              {moment(
                                                comment.createdAt
                                              ).fromNow()}
                                            </span>
                                          </div>
                                          <p>{comment.content}</p>
                                        </div>
                                      </div>
                                    </div>
                                  ))
                                ) : (
                                  <p className="no-comments">
                                    No comments yet. Start the discussion!
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })
                  ) : (
                    <div className="no-posts">
                      <p>
                        {feedFilter === "photos"
                          ? "No photo updates yet."
                          : "No posts yet. Visit again soon!"}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Sticky Creator / Seller Feed Sidebar */}
              <aside className="feed-sidebar">
                <div className="sidebar-card">
                  <h3>About {user.username}</h3>
                  <p className="sidebar-bio">
                    {user.desc || "Active freelance seller on SkillBazaar."}
                  </p>
                  <div className="sidebar-metrics">
                    <div>
                      <strong>{validRating.toFixed(1)} ★</strong>
                      <span>Rating</span>
                    </div>
                    <div>
                      <strong>{totalSales}</strong>
                      <span>Sales</span>
                    </div>
                    <div>
                      <strong>{gigs?.length || 0}</strong>
                      <span>Gigs</span>
                    </div>
                  </div>

                  {!isOwnProfile && currentUser && (
                    <button
                      type="button"
                      className="sidebar-msg-btn"
                      onClick={handleContact}
                    >
                      Message {user.username}
                    </button>
                  )}
                </div>

                {gigs?.length > 0 && (
                  <div className="sidebar-card">
                    <h3>Featured Services</h3>
                    <div className="sidebar-gigs-list">
                      {gigs.slice(0, 3).map((g) => (
                        <Link
                          key={g._id}
                          to={`/gig/${g._id}`}
                          className="sidebar-gig-item"
                        >
                          <img
                            src={g.cover || "/img/cover-image.jpg"}
                            alt={g.title}
                          />
                          <div>
                            <p>{g.title}</p>
                            <span>&#x09F3;{g.price}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </aside>
            </div>
          ) : null}
        </div>
      </div>

      {modalImageUrl && (
        <div
          className="image-modal-overlay"
          onClick={() => setModalImageUrl(null)}
        >
          <div
            className="image-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={modalImageUrl} alt="Enlarged view" />
            <button
              className="close-modal-button"
              onClick={() => setModalImageUrl(null)}
              aria-label="Close modal"
            >
              &times;
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
