import React, { useState, useEffect } from "react";
import Review from "../review/Review.jsx";
import "./Reviews.scss";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useLocation } from "react-router-dom";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import StarBorderRoundedIcon from "@mui/icons-material/StarBorderRounded";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import newRequst from "../../pages/utils/newRequst.js";

const STAR_LABELS = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

const Reviews = ({ gigId }) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  const [star, setStar] = useState(5);
  const [hoverStar, setHoverStar] = useState(0);
  const [desc, setDesc] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");

  useEffect(() => {
    if (location.hash === "#reviews-section") {
      const el = document.getElementById("reviews-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [location.hash]);

  const { data: gigData } = useQuery({
    queryKey: ["gig", gigId],
    queryFn: () =>
      newRequst.get(`/gigs/single/${gigId}`).then((res) => res.data),
  });

  const {
    isLoading,
    error,
    data: reviews,
  } = useQuery({
    queryKey: ["reviews", gigId],
    queryFn: () => newRequst.get(`/reviews/${gigId}`).then((res) => res.data),
  });

  const mutation = useMutation({
    mutationFn: (review) => {
      return newRequst.post("/reviews", review);
    },
    onSuccess: () => {
      setDesc("");
      setStar(5);
      setSubmitError("");
      setSubmitSuccess("Your review has been published. Thank you!");
      queryClient.invalidateQueries(["reviews", gigId]);
      queryClient.invalidateQueries(["gig", gigId]);
      if (gigData?.userId) {
        queryClient.invalidateQueries(["profile", gigData.userId]);
      }
    },
    onError: (err) => {
      const msg =
        err?.response?.data?.message ||
        (typeof err?.response?.data === "string" ? err.response.data : null) ||
        "Could not submit your review. Please try again.";
      setSubmitSuccess("");
      setSubmitError(msg);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");

    if (!currentUser) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }

    if (!desc.trim()) {
      setSubmitError("Please write a short comment before submitting.");
      return;
    }

    mutation.mutate({ gigId, desc: desc.trim(), star });
  };

  const isGigOwner = Boolean(currentUser && gigData?.userId === currentUser._id);
  const hasAlreadyReviewed = Boolean(
    currentUser &&
      Array.isArray(reviews) &&
      reviews.some((r) => r.userId === currentUser._id)
  );
  const avgRating =
    gigData?.starNumber > 0
      ? (gigData.totalStars / gigData.starNumber).toFixed(1)
      : null;

  const activeStar = hoverStar || star;

  return (
    <div className="reviews" id="reviews-section">
      <div className="reviews-header">
        <div className="title-block">
          <h2>Reviews</h2>
          {avgRating && (
            <span className="avg-pill">
              <StarRoundedIcon sx={{ fontSize: 16 }} />
              <strong>{avgRating}</strong>
            </span>
          )}
        </div>
        {Array.isArray(reviews) && (
          <span className="review-count">
            {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </span>
        )}
      </div>

      <div className="add">
        <h3>Rate &amp; Review This Service</h3>

        {!currentUser ? (
          <div className="review-auth-prompt">
            <p>Sign in to share your rating and feedback with this seller.</p>
            <button
              type="button"
              className="login-prompt-btn"
              onClick={() =>
                navigate("/login", { state: { from: location.pathname } })
              }
            >
              Log In to Review
            </button>
          </div>
        ) : isGigOwner ? (
          <div className="review-notice info">
            You own this gig. You can reply directly to buyer reviews below.
          </div>
        ) : hasAlreadyReviewed ? (
          <div className="review-notice success">
            <CheckCircleOutlineIcon sx={{ fontSize: 18 }} />
            <span>
              {submitSuccess ||
                "You have already reviewed this service. Thank you!"}
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="star-picker-row">
              <span className="picker-label">Your rating:</span>
              <div
                className="star-buttons"
                onMouseLeave={() => setHoverStar(0)}
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={`star-btn ${value <= activeStar ? "filled" : ""}`}
                    onMouseEnter={() => setHoverStar(value)}
                    onClick={() => setStar(value)}
                    aria-label={`Rate ${value} out of 5 stars`}
                  >
                    {value <= activeStar ? (
                      <StarRoundedIcon sx={{ fontSize: 26 }} />
                    ) : (
                      <StarBorderRoundedIcon sx={{ fontSize: 26 }} />
                    )}
                  </button>
                ))}
              </div>
              <span className="star-text-badge">
                {activeStar}/5 · {STAR_LABELS[activeStar]}
              </span>
            </div>

            <textarea
              rows={3}
              value={desc}
              onChange={(e) => {
                setDesc(e.target.value);
                if (submitError) setSubmitError("");
              }}
              placeholder="How was the delivery quality, communication, and overall experience?"
            />

            {submitError && (
              <div className="review-notice error">{submitError}</div>
            )}
            {submitSuccess && (
              <div className="review-notice success">
                <CheckCircleOutlineIcon sx={{ fontSize: 18 }} />
                <span>{submitSuccess}</span>
              </div>
            )}

            <div className="controls">
              <span className="helper-text">
                Ratings update the seller&apos;s profile score automatically.
              </span>
              <button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Publishing..." : "Submit Review"}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="reviews-list">
        {isLoading ? (
          <p className="state-msg">Loading reviews...</p>
        ) : error ? (
          <p className="state-msg error">Unable to load reviews.</p>
        ) : reviews?.length === 0 ? (
          <p className="state-msg">No reviews yet. Be the first to review!</p>
        ) : (
          reviews.map((review) => (
            <Review key={review._id} review={review} gigData={gigData} />
          ))
        )}
      </div>
    </div>
  );
};

export default Reviews;
