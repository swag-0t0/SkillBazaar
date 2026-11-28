import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import SendIcon from "@mui/icons-material/Send";
import CloseIcon from "@mui/icons-material/Close";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import ThumbDownOutlinedIcon from "@mui/icons-material/ThumbDownOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import StarBorderRoundedIcon from "@mui/icons-material/StarBorderRounded";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import "./Profile.scss";
import newRequst from "../utils/newRequst";
import profileupload from "../utils/profileupload";
import getCurrentUser from "../utils/getCurrentUser";
import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner";
import Orders from "../orders/Orders.jsx";

const STAR_LABELS = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentUser = getCurrentUser();
  const isOwnProfile = currentUser?._id === id;

  const requestedTab = searchParams.get("tab");
  const getSafeTab = (tab) => {
    if (tab === "orders") return isOwnProfile ? "orders" : "overview";
    if (["services", "reviews", "blog"].includes(tab)) return tab;
    return "overview";
  };

  const [activeTab, setActiveTab] = useState(() => getSafeTab(requestedTab));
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

  const queryClient = useQueryClient();

  const [activeReplyPostId, setActiveReplyPostId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [modalImageUrl, setModalImageUrl] = useState(null);

  const [selectedReviewGigId, setSelectedReviewGigId] = useState("");
  const [reviewStar, setReviewStar] = useState(5);
  const [reviewHoverStar, setReviewHoverStar] = useState(0);
  const [reviewDesc, setReviewDesc] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["profile", id],
    queryFn: () => newRequst.get(`/profile/${id}`).then((res) => res.data),
  });

  const reviewMutation = useMutation({
    mutationFn: (payload) => newRequst.post("/reviews", payload),
    onSuccess: (_, variables) => {
      setReviewDesc("");
      setReviewStar(5);
      setReviewError("");
      setReviewSuccess("Your rating and review have been published!");
      queryClient.invalidateQueries(["profile", id]);
      queryClient.invalidateQueries(["reviews", variables.gigId]);
      queryClient.invalidateQueries(["gig", variables.gigId]);
    },
    onError: (err) => {
      const msg =
        err?.response?.data?.message ||
        (typeof err?.response?.data === "string" ? err.response.data : null) ||
        "Could not submit review. Please try again.";
      setReviewSuccess("");
      setReviewError(msg);
    },
  });

  useEffect(() => {
    setActiveTab(getSafeTab(searchParams.get("tab")));
  }, [id, searchParams, isOwnProfile]);

  const selectTab = (tab) => {
    const safeTab = getSafeTab(tab);
    setActiveTab(safeTab);
    if (safeTab === "overview") {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ tab: safeTab }, { replace: true });
    }
  };

  useEffect(() => {
    if (Array.isArray(data?.gigs) && data.gigs.length > 0) {
      const hasValidSelection = data.gigs.some(
        (g) => g._id === selectedReviewGigId
      );
      if (!hasValidSelection) {
        const firstUnreviewed = data.gigs.find(
          (g) =>
            !g.reviews?.some(
              (r) => (r.userId?._id || r.userId) === currentUser?._id
            )
        );
        setSelectedReviewGigId((firstUnreviewed || data.gigs[0])._id);
      }
    }
  }, [data?.gigs, currentUser?._id, selectedReviewGigId]);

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
  const confirmedOrders =
    typeof data.confirmedOrders === "number" ? data.confirmedOrders : totalSales;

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

  const scrollToRateSeller = () => {
    selectTab("reviews");
    setTimeout(() => {
      const el = document.getElementById("profile-rate-seller");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 60);
  };

  const reviewedGigIds = new Set(
    Array.isArray(gigs) && currentUser?._id
      ? gigs
          .filter((g) =>
            g.reviews?.some(
              (r) => (r.userId?._id || r.userId) === currentUser._id
            )
          )
          .map((g) => g._id)
      : []
  );

  const selectedGigAlreadyReviewed = Boolean(
    selectedReviewGigId && reviewedGigIds.has(selectedReviewGigId)
  );
  const allGigsReviewedByUser = Boolean(
    Array.isArray(gigs) &&
      gigs.length > 0 &&
      currentUser?._id &&
      gigs.every((g) => reviewedGigIds.has(g._id))
  );
  const activeReviewStar = reviewHoverStar || reviewStar;

  const handleProfileReviewSubmit = (e) => {
    e.preventDefault();
    setReviewError("");
    setReviewSuccess("");

    if (!currentUser) {
      navigate("/login", { state: { from: `/profile/${id}` } });
      return;
    }

    if (!selectedReviewGigId) {
      setReviewError("Please select one of this seller's services to review.");
      return;
    }

    if (!reviewDesc.trim()) {
      setReviewError("Please write a short comment before submitting.");
      return;
    }

    reviewMutation.mutate({
      gigId: selectedReviewGigId,
      desc: reviewDesc.trim(),
      star: reviewStar,
    });
  };

  const filteredBlogs = Array.isArray(blogs)
    ? feedFilter === "photos"
      ? blogs.filter((b) => Boolean(b.image))
      : blogs
    : [];

  const renderGigCard = (gig) => {
    const gigAvg =
      gig.starNumber > 0
        ? (gig.totalStars / gig.starNumber).toFixed(1)
        : null;

    return (
      <Link key={gig._id} to={`/gig/${gig._id}`} className="showcase-gig-card">
        <div className="gig-thumb-wrap">
          <img
            src={gig.cover || "/img/cover-image.jpg"}
            alt={gig.title}
          />
          <span className="gig-cat-tag">{gig.catagory}</span>
          {gigAvg && (
            <span className="gig-rating-tag">
              ★ {gigAvg} ({gig.starNumber})
            </span>
          )}
        </div>

        <div className="gig-card-body">
          <h3>{gig.title}</h3>
          <p className="gig-summary">
            {gig.shortDesc ||
              gig.desc?.substring(0, 95) ||
              "View full service scope, deliverables, and packages."}
          </p>

          <div className="gig-card-meta">
            <span className="gig-price">&#x09F3;{gig.price}</span>
            <span className="gig-sales">
              {gig.sales || 0} {(gig.sales || 0) === 1 ? "order" : "orders"} ·{" "}
              {gig.deliveryTime}d delivery
            </span>
          </div>
        </div>
      </Link>
    );
  };

  const renderReviewsList = (items) => {
    if (!items || items.length === 0) {
      return (
        <div className="empty-reviews-state">
          No client reviews yet.
        </div>
      );
    }

    return (
      <div className="reviews-stream">
        {items.map((rev) => (
          <div key={rev._id} className="review-stream-row">
            <img
              src={rev.userId?.img || "/img/person.jpg"}
              alt={rev.userId?.username || "Buyer"}
              className="reviewer-avatar"
            />
            <div className="review-stream-body">
              <div className="review-stream-top">
                <div className="reviewer-meta">
                  <strong>{rev.userId?.username || "Buyer"}</strong>
                  {rev.createdAt && (
                    <span className="review-date">
                      {moment(rev.createdAt).fromNow()}
                    </span>
                  )}
                </div>
                <span className="review-star-pill">★ {rev.star}.0</span>
              </div>
              <p className="review-copy">{rev.desc}</p>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderReviewComposer = () => {
    if (isOwnProfile) return null;

    return (
      <div className="profile-review-box" id="profile-rate-seller">
        <div className="review-box-head">
          <h3>Rate &amp; Review {user.username}</h3>
          <p>
            Share your feedback on one of this seller&apos;s services to help
            other buyers.
          </p>
        </div>

        {!gigs || gigs.length === 0 ? (
          <div className="review-notice info">
            This seller hasn&apos;t published any services yet.
          </div>
        ) : !currentUser ? (
          <div className="review-auth-prompt">
            <span>Log in to leave a star rating and written review.</span>
            <button
              type="button"
              className="login-review-btn"
              onClick={() =>
                navigate("/login", { state: { from: `/profile/${id}` } })
              }
            >
              Log In to Review
            </button>
          </div>
        ) : allGigsReviewedByUser ? (
          <div className="review-notice success">
            <CheckCircleOutlineIcon sx={{ fontSize: 18 }} />
            <span>
              {reviewSuccess ||
                "You have already reviewed all published services from this seller. Thank you!"}
            </span>
          </div>
        ) : (
          <form onSubmit={handleProfileReviewSubmit} className="profile-review-form">
            <div className="form-row-top">
              <div className="gig-select-group">
                <label htmlFor="profile-review-gig">Service / Gig</label>
                <select
                  id="profile-review-gig"
                  value={selectedReviewGigId}
                  onChange={(e) => {
                    setSelectedReviewGigId(e.target.value);
                    setReviewError("");
                    setReviewSuccess("");
                  }}
                >
                  {gigs.map((gig) => {
                    const reviewed = reviewedGigIds.has(gig._id);
                    return (
                      <option key={gig._id} value={gig._id}>
                        {gig.title}
                        {reviewed ? " (Already reviewed)" : ""}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="star-picker-group">
                <span className="picker-label">Your rating</span>
                <div className="star-picker-inline">
                  <div
                    className="star-buttons"
                    onMouseLeave={() => setReviewHoverStar(0)}
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        className={`star-btn ${
                          value <= activeReviewStar ? "filled" : ""
                        }`}
                        onMouseEnter={() => setReviewHoverStar(value)}
                        onClick={() => setReviewStar(value)}
                        aria-label={`Rate ${value} out of 5 stars`}
                      >
                        {value <= activeReviewStar ? (
                          <StarRoundedIcon sx={{ fontSize: 26 }} />
                        ) : (
                          <StarBorderRoundedIcon sx={{ fontSize: 26 }} />
                        )}
                      </button>
                    ))}
                  </div>
                  <span className="star-label-pill">
                    {activeReviewStar}/5 · {STAR_LABELS[activeReviewStar]}
                  </span>
                </div>
              </div>
            </div>

            {selectedGigAlreadyReviewed ? (
              <div className="review-notice info">
                <CheckCircleOutlineIcon sx={{ fontSize: 18 }} />
                <span>
                  You&apos;ve already reviewed this gig. Choose another service
                  above if you want to leave an additional review.
                </span>
              </div>
            ) : (
              <>
                <textarea
                  rows={3}
                  value={reviewDesc}
                  onChange={(e) => {
                    setReviewDesc(e.target.value);
                    if (reviewError) setReviewError("");
                  }}
                  placeholder={`How was your experience working with ${user.username}?`}
                />

                {reviewError && (
                  <div className="review-notice error">{reviewError}</div>
                )}
                {reviewSuccess && (
                  <div className="review-notice success">
                    <CheckCircleOutlineIcon sx={{ fontSize: 18 }} />
                    <span>{reviewSuccess}</span>
                  </div>
                )}

                <div className="review-form-actions">
                  <span className="helper-note">
                    Updates both the selected gig and {user.username}&apos;s
                    overall rating.
                  </span>
                  <button
                    type="submit"
                    className="submit-profile-review-btn"
                    disabled={reviewMutation.isPending}
                  >
                    {reviewMutation.isPending ? "Submitting..." : "Submit Review"}
                  </button>
                </div>
              </>
            )}
          </form>
        )}
      </div>
    );
  };

  const renderRatingBarsBlock = () => (
    <div className="rating-bars">
      {ratingStats.map((stat) => (
        <div key={stat.stars} className="rating-bar-row">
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
  );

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
                  {user.isSeller && <span className="seller-pill">Seller</span>}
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
                    <span className="confirmed-orders-badge">
                      <VerifiedOutlinedIcon sx={{ fontSize: 15 }} />
                      <strong>{confirmedOrders}</strong>{" "}
                      {confirmedOrders === 1
                        ? "confirmed order"
                        : "confirmed orders"}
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
              ) : (
                <>
                  {showSellerFeatures && gigs?.length > 0 && (
                    <button
                      type="button"
                      className="rate-seller-shortcut-btn"
                      onClick={scrollToRateSeller}
                    >
                      <StarRoundedIcon sx={{ fontSize: 18, color: "#f59e0b" }} />
                      <span>Rate &amp; Review</span>
                    </button>
                  )}
                  {currentUser ? (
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
                </>
              )}
            </div>
          </div>

          <div className="profile-tabs-bar">
            <div className="tabs">
              <button
                type="button"
                className={activeTab === "overview" ? "active" : ""}
                onClick={() => selectTab("overview")}
              >
                Overview
              </button>
              {showSellerFeatures && (
                <>
                  <button
                    type="button"
                    className={activeTab === "services" ? "active" : ""}
                    onClick={() => selectTab("services")}
                  >
                    Services ({gigs?.length || 0})
                  </button>
                  <button
                    type="button"
                    className={activeTab === "reviews" ? "active" : ""}
                    onClick={() => selectTab("reviews")}
                  >
                    Reviews ({totalReviews})
                  </button>
                  <button
                    type="button"
                    className={activeTab === "blog" ? "active" : ""}
                    onClick={() => selectTab("blog")}
                  >
                    Feed &amp; Updates ({blogs?.length || 0})
                  </button>
                </>
              )}
              {isOwnProfile && (
                <button
                  type="button"
                  className={`orders-tab-btn ${
                    activeTab === "orders" ? "active" : ""
                  }`}
                  onClick={() => selectTab("orders")}
                >
                  <LockOutlinedIcon sx={{ fontSize: 14 }} />
                  <span>My Orders</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="content">
          {activeTab === "overview" && (
            <div className="overview-layout">
              <aside className="profile-sidebar">
                <div className="sidebar-surface">
                  <div className="sidebar-block">
                    <div className="block-head">
                      <h2>About</h2>
                      {isOwnProfile && (
                        <Link
                          to={`/profile/edit/${currentUser._id}`}
                          className="inline-edit-link"
                        >
                          Edit
                        </Link>
                      )}
                    </div>
                    <p className="bio-text">
                      {user.desc ||
                        (user.isSeller
                          ? "Freelance service provider on SkillBazaar."
                          : "Member on SkillBazaar.")}
                    </p>
                  </div>

                  <div className="sidebar-block">
                    <h3>Profile Details</h3>
                    <dl className="detail-list">
                      <div>
                        <dt>Location</dt>
                        <dd>{user.country || "Bangladesh"}</dd>
                      </div>
                      <div>
                        <dt>Member Since</dt>
                        <dd>{new Date(user.createdAt).toLocaleDateString()}</dd>
                      </div>
                      <div>
                        <dt>Account Level</dt>
                        <dd className="cap">{profile?.status || "new"}</dd>
                      </div>
                      <div>
                        <dt>Role</dt>
                        <dd>{user.isSeller ? "Verified Seller" : "Buyer"}</dd>
                      </div>
                      {showSellerFeatures && (
                        <div>
                          <dt>Confirmed Orders</dt>
                          <dd className="confirmed-orders-val">
                            {confirmedOrders} completed
                          </dd>
                        </div>
                      )}
                      {isOwnProfile && user.email && (
                        <div>
                          <dt>Email (Private)</dt>
                          <dd>{user.email}</dd>
                        </div>
                      )}
                    </dl>
                  </div>

                  {showSellerFeatures && (
                    <div className="sidebar-block">
                      <div className="block-head">
                        <h3>Rating Snapshot</h3>
                        <button
                          type="button"
                          className="text-nav-btn"
                          onClick={() => selectTab("reviews")}
                        >
                          All ({totalReviews})
                        </button>
                      </div>
                      <div className="compact-rating-hero">
                        <strong>{validRating.toFixed(1)}</strong>
                        <div>
                          <div className="stars-row">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <i
                                key={s}
                                className={`fas fa-star ${
                                  s <= validRating ? "filled" : ""
                                }`}
                              />
                            ))}
                          </div>
                          <span>
                            Based on {totalReviews}{" "}
                            {totalReviews === 1 ? "review" : "reviews"}
                          </span>
                        </div>
                      </div>
                      {renderRatingBarsBlock()}
                    </div>
                  )}

                  <div className="sidebar-block">
                    <h3>Connect</h3>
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
                  </div>
                </div>
              </aside>

              <div className="profile-main">
                {showSellerFeatures && (
                  <>
                    <section className="main-panel">
                      <div className="panel-header">
                        <div>
                          <h2>Published Services</h2>
                          <p className="panel-sub">
                            Explore packages offered by {user.username}
                          </p>
                        </div>
                        <div className="panel-header-actions">
                          {gigs?.length > 4 && (
                            <button
                              type="button"
                              className="panel-link-btn"
                              onClick={() => selectTab("services")}
                            >
                              View all ({gigs.length})
                            </button>
                          )}
                          {isOwnProfile && (
                            <Link to="/add" className="add-gig-btn-sm">
                              <i className="fas fa-plus" /> Add Gig
                            </Link>
                          )}
                        </div>
                      </div>

                      {gigs && gigs.length > 0 ? (
                        <div className="showcase-gigs-grid two-col">
                          {gigs.slice(0, 4).map(renderGigCard)}
                        </div>
                      ) : (
                        <div className="empty-gigs">
                          <p>No gigs available yet</p>
                          {isOwnProfile && (
                            <Link to="/add" className="add-gig-btn">
                              <i className="fas fa-plus" /> Create Your First
                              Gig
                            </Link>
                          )}
                        </div>
                      )}
                    </section>

                    <section className="main-panel">
                      <div className="panel-header">
                        <div>
                          <h2>Client Feedback</h2>
                          <p className="panel-sub">
                            Recent ratings and written reviews across all
                            services
                          </p>
                        </div>
                        {totalReviews > 4 && (
                          <button
                            type="button"
                            className="panel-link-btn"
                            onClick={() => selectTab("reviews")}
                          >
                            All {totalReviews} reviews
                          </button>
                        )}
                      </div>

                      {renderReviewsList(data.rating?.reviews?.slice(0, 4))}

                      {renderReviewComposer()}
                    </section>
                  </>
                )}

                {!showSellerFeatures && (
                  <section className="main-panel">
                    <div className="panel-header">
                      <div>
                        <h2>Activity Overview</h2>
                        <p className="panel-sub">
                          Member profile on SkillBazaar
                        </p>
                      </div>
                    </div>
                    {isOwnProfile ? (
                      <div className="buyer-orders-cta">
                        <p className="buyer-overview-note">
                          Manage your purchases, download payment receipts, and review completed services directly from your private Orders tab.
                        </p>
                        <button
                          type="button"
                          className="open-orders-btn"
                          onClick={() => selectTab("orders")}
                        >
                          <LockOutlinedIcon sx={{ fontSize: 16 }} />
                          <span>Open My Orders</span>
                        </button>
                      </div>
                    ) : (
                      <p className="buyer-overview-note">
                        {`${user.username} is a buyer on SkillBazaar.`}
                      </p>
                    )}
                  </section>
                )}
              </div>
            </div>
          )}

          {showSellerFeatures && activeTab === "services" && (
            <section className="main-panel full-width-panel">
              <div className="panel-header">
                <div>
                  <h2>All Services by {user.username}</h2>
                  <p className="panel-sub">
                    {gigs?.length || 0} active{" "}
                    {(gigs?.length || 0) === 1 ? "service" : "services"}
                  </p>
                </div>
                {isOwnProfile && (
                  <Link to="/add" className="add-gig-btn-sm">
                    <i className="fas fa-plus" /> Add New Gig
                  </Link>
                )}
              </div>

              {gigs && gigs.length > 0 ? (
                <div className="showcase-gigs-grid three-col">
                  {gigs.map(renderGigCard)}
                </div>
              ) : (
                <div className="empty-gigs">
                  <p>No gigs available yet</p>
                  {isOwnProfile && (
                    <Link to="/add" className="add-gig-btn">
                      <i className="fas fa-plus" /> Create Your First Gig
                    </Link>
                  )}
                </div>
              )}
            </section>
          )}

          {showSellerFeatures && activeTab === "reviews" && (
            <section className="main-panel full-width-panel reviews-tab-panel">
              <div className="panel-header">
                <div>
                  <h2>Ratings &amp; Client Reviews</h2>
                  <p className="panel-sub">
                    Aggregated across {gigs?.length || 0}{" "}
                    {(gigs?.length || 0) === 1 ? "service" : "services"}
                  </p>
                </div>
              </div>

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
                    {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
                  </span>
                </div>

                {renderRatingBarsBlock()}
              </div>

              {renderReviewComposer()}

              <div className="reviews-tab-list-wrap">
                <h3>All Written Reviews ({totalReviews})</h3>
                {renderReviewsList(data.rating?.reviews)}
              </div>
            </section>
          )}

          {showSellerFeatures && activeTab === "blog" && (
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
                      <strong>{confirmedOrders}</strong>
                      <span>Confirmed</span>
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
          )}

          {isOwnProfile && activeTab === "orders" && (
            <section className="main-panel full-width-panel orders-tab-panel">
              <Orders embedded />
            </section>
          )}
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
