import React, { useState, useEffect, useRef } from "react";
import { ThumbUp, ThumbDown, Send, Reply } from "@mui/icons-material";
import "./Review.scss";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../../pages/utils/newRequst.js";
import { useNavigate } from "react-router-dom";
import LoadingSpinner from "../loadingspinner/LoadingSpinner.jsx";

const Review = ({ review, gigData }) => {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const [likes, setLikes] = useState(review.likes || 0);
  const [dislikes, setDislikes] = useState(review.dislikes || 0);
  const [hasLiked, setHasLiked] = useState(
    review.likedBy?.includes(currentUser?._id)
  );
  const [hasDisliked, setHasDisliked] = useState(
    review.dislikedBy?.includes(currentUser?._id)
  );
  const [reviewState, setReview] = useState({
    ...review,
    replies: review.replies || [],
  });
  const [replyVisible, setReplyVisible] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isGigOwner, setIsGigOwner] = useState(false);
  const [showLikesBox, setShowLikesBox] = useState(false);
  const [showDislikesBox, setShowDislikesBox] = useState(false);
  const [likedByUsers, setLikedByUsers] = useState([]);
  const [dislikedByUsers, setDislikedByUsers] = useState([]);
  const likesBoxRef = useRef(null);
  const dislikesBoxRef = useRef(null);

  const { isLoading, error, data } = useQuery({
    queryKey: ["reviewUser", review.userId],
    queryFn: () =>
      newRequst.get(`/users/${review.userId}`).then((res) => res.data),
  });

  const { data: ownerData } = useQuery({
    queryKey: ["user", gigData?.userId],
    queryFn: () =>
      newRequst.get(`/users/${gigData?.userId}`).then((res) => res.data),
    enabled: !!gigData?.userId,
  });

  useEffect(() => {
    if (gigData && currentUser) {
      setIsGigOwner(gigData.userId === currentUser._id);
    }
  }, [gigData, currentUser]);

  const handleLikeDislike = async (action) => {
    if (!currentUser) {
      alert("Please login to like/dislike reviews");
      return;
    }

    if (review.userId === currentUser._id) {
      alert("You cannot like/dislike your own review");
      return;
    }

    try {
      const res = await newRequst.put(`/reviews/${review._id}/like-dislike`, {
        action,
        userId: currentUser._id,
      });

      if (res.data) {
        setLikes(res.data.likes);
        setDislikes(res.data.dislikes);

        if (action === "like") {
          setHasLiked(!hasLiked);
          if (hasDisliked) setHasDisliked(false);
        } else {
          setHasDisliked(!hasDisliked);
          if (hasLiked) setHasLiked(false);
        }
      }
    } catch (err) {
      console.error("Like/Dislike Error:", err);
    }
  };

  const handleReplyClick = () => {
    setReplyVisible((prev) => !prev);
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    try {
      const res = await newRequst.post(`/reviews/${review._id}/reply`, {
        text: replyText,
      });

      setReview((prevReview) => ({
        ...prevReview,
        replies: [...prevReview.replies, res.data.replies.slice(-1)[0]],
      }));

      setReplyText("");
      setReplyVisible(false);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLikedByUsers = async () => {
    try {
      const res = await newRequst.get(`/reviews/${review._id}/liked-by`);
      setLikedByUsers(res.data);
    } catch (err) {
      console.error("Error fetching liked by users:", err);
    }
  };

  const fetchDislikedByUsers = async () => {
    try {
      const res = await newRequst.get(`/reviews/${review._id}/disliked-by`);
      setDislikedByUsers(res.data);
    } catch (err) {
      console.error("Error fetching disliked by users:", err);
    }
  };

  const handleLikesCountClick = () => {
    fetchLikedByUsers();
    setShowLikesBox((prev) => !prev);
    setShowDislikesBox(false);
  };

  const handleDislikesCountClick = () => {
    fetchDislikedByUsers();
    setShowDislikesBox((prev) => !prev);
    setShowLikesBox(false);
  };

  const handleClickOutside = (event) => {
    if (
      likesBoxRef.current &&
      !likesBoxRef.current.contains(event.target) &&
      dislikesBoxRef.current &&
      !dislikesBoxRef.current.contains(event.target)
    ) {
      setShowLikesBox(false);
      setShowDislikesBox(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleProfileClick = (e, userId) => {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem("currentUser"));

    if (!user) {
      alert("Please log in first to view user profile.");
      navigate("/login", {
        state: { from: `/profile/${userId}` },
      });
      return;
    }

    navigate(`/profile/${userId}`);
  };

  return (
    <div className="review">
      <div className="review-top">
        {isLoading ? (
          <LoadingSpinner />
        ) : error ? (
          <span className="error-message">Could not load reviewer</span>
        ) : (
          <div className="user">
            <img
              src={data?.img || "/img/person.jpg"}
              alt="User"
              className="user-avatar"
              onClick={(e) => handleProfileClick(e, data?._id)}
            />
            <div className="info">
              <a
                href={`/profile/${data?._id}`}
                onClick={(e) => handleProfileClick(e, data?._id)}
                className="username-link"
              >
                <span>{data?.username}</span>
              </a>
              <div className="country">
                <span>{data?.country || "Bangladesh"}</span>
              </div>
            </div>
          </div>
        )}

        <div className="stars">
          {Array(reviewState.star)
            .fill()
            .map((_, i) => (
              <span key={i}>&#9733;</span>
            ))}
          <span className="star-score">{reviewState.star}.0</span>
        </div>
      </div>

      <p className="review-body">{reviewState.desc}</p>
      <p className="date">
        {new Date(reviewState.createdAt || data?.createdAt).toLocaleString()}
      </p>

      <div className="actions">
        <div className="like-dislike-group">
          <div className="like-container" ref={likesBoxRef}>
            <button
              type="button"
              className={`reaction-btn ${hasLiked ? "active" : ""}`}
              onClick={() => handleLikeDislike("like")}
              aria-label="Like review"
            >
              <ThumbUp sx={{ fontSize: 16 }} />
            </button>
            <span className="count" onClick={handleLikesCountClick}>
              {likes}
            </span>
            {showLikesBox && likedByUsers.length > 0 && (
              <div className="floating-box">
                {likedByUsers.map((user) => (
                  <div key={user._id} className="user-item">
                    {user.username}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dislike-container" ref={dislikesBoxRef}>
            <button
              type="button"
              className={`reaction-btn dislike ${hasDisliked ? "active" : ""}`}
              onClick={() => handleLikeDislike("dislike")}
              aria-label="Dislike review"
            >
              <ThumbDown sx={{ fontSize: 16 }} />
            </button>
            <span className="count" onClick={handleDislikesCountClick}>
              {dislikes}
            </span>
            {showDislikesBox && dislikedByUsers.length > 0 && (
              <div className="floating-box">
                {dislikedByUsers.map((user) => (
                  <div key={user._id} className="user-item">
                    {user.username}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {isGigOwner && (
          <div className="reply-container">
            <button
              type="button"
              className={`reply-toggle ${replyVisible ? "active" : ""}`}
              onClick={handleReplyClick}
            >
              <Reply sx={{ fontSize: 16 }} />
              <span>Reply</span>
            </button>
          </div>
        )}
      </div>

      {replyVisible && (
        <div className="reply-box">
          <div className="reply-header">
            <img
              src={ownerData?.img || "/img/person.jpg"}
              alt="Owner"
              className="owner-avatar"
            />
            <span className="owner-name">{ownerData?.username}</span>
          </div>
          <form onSubmit={handleReplySubmit}>
            <textarea
              className="reply-input"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write your reply..."
              rows={2}
            />
            <button className="reply-button" type="submit" aria-label="Send reply">
              <Send className="send-icon" />
            </button>
          </form>
        </div>
      )}

      {reviewState.replies &&
        reviewState.replies.map((reply, index) => (
          <div key={index} className="seller-reply">
            <div className="reply-header">
              <img
                src={ownerData?.img || "/img/person.jpg"}
                alt="Owner"
                className="owner-avatar"
              />
              <div className="reply-info">
                <span className="owner-name">{ownerData?.username} · Seller</span>
                <span className="reply-date">
                  {new Date(reply.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
            <p className="reply-text">{reply.text}</p>
          </div>
        ))}
    </div>
  );
};

export default Review;
