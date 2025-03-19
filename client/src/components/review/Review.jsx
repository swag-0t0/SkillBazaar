import React, { useState } from "react";
import { ThumbUp, ThumbDown, Send, Reply } from "@mui/icons-material";
import "./Review.scss";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../../pages/utils/newRequst.js";

const Review = ({ review, gigData }) => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const [likes, setLikes] = useState(review.likes || 0);
  const [dislikes, setDislikes] = useState(review.dislikes || 0);
  const [hasLiked, setHasLiked] = useState(review.likedBy?.includes(currentUser?._id));
  const [hasDisliked, setHasDisliked] = useState(review.dislikedBy?.includes(currentUser?._id));
  const [replyVisible, setReplyVisible] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isGigOwner, setIsGigOwner] = useState(false);

  const { isLoading, error, data } = useQuery({
    
    queryKey: ["reviewUser", review.userId],
    queryFn: () =>
      newRequst.get(`/users/${review.userId}`).then((res) => {
        console.log("user fetched")
        return res.data;
      }),
  });

  // Add user query for the gig owner
  const { data: ownerData } = useQuery({
    queryKey: ["user", gigData?.userId],
    queryFn: () => newRequst.get(`/users/${gigData?.userId}`).then((res) => res.data),
    enabled: !!gigData?.userId
  });

  // Remove the gig query and use useEffect instead
  React.useEffect(() => {
    if (gigData && currentUser) {
      const isOwner = gigData.userId === currentUser._id;
      setIsGigOwner(isOwner);
    }
  }, [gigData, currentUser]);

  // Add useEffect to monitor isGigOwner changes
  React.useEffect(() => {
    console.log("isGigOwner updated:", isGigOwner);
  }, [isGigOwner]);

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
        userId: currentUser._id
      });
      
      if (res.data) {
        setLikes(res.data.likes);
        setDislikes(res.data.dislikes);
        
        if (action === 'like') {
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

  const handleReplySubmit = async () => {
    if (!replyText.trim()) return;

    try {
      await newRequst.post(`/reviews/${review._id}/reply`, {
        text: replyText
      });
      setReplyText("");
      setReplyVisible(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="review">
      {isLoading ? (
        "Loading"
      ) : error ? (
        "Error Here!"
      ) : (
        <div className="user">
          <img src={data?.img || "../img/person.jpg"} alt="User" />
          <div className="info">
            <span>{data?.username}</span>
            <div className="country">
              <span>{data?.country}</span>
            </div>
          </div>
        </div>
      )}
      <div className="stars">
        {Array(review.star)
          .fill()
          .map((_, i) => (
            <span key={i}>&#9733;</span>
          ))}
        <span>{review.star}</span>
      </div>
      <p>{review.desc}</p>
      <div className="actions">
        <div className="like-dislike-group">
          <div className="like-container">
            <img
              className={hasLiked ? 'active' : ''}
              src="https://img.icons8.com/forma-light/24/facebook-like.png"
              alt="Like"
              onClick={() => handleLikeDislike('like')}
            />
            <span className="count">{likes}</span>
          </div>
          <div className="dislike-container">
            <img
              className={hasDisliked ? 'active' : ''}
              src="https://img.icons8.com/material-outlined/24/thumbs-down.png"
              alt="Dislike"
              onClick={() => handleLikeDislike('dislike')}
            />
            <span className="count">{dislikes}</span>
          </div>
        </div>
        {isGigOwner && (
          <div className="reply-container">
            <Reply 
              className={`reply-icon ${replyVisible ? 'active' : ''}`}
              onClick={handleReplyClick}
            />
          </div>
        )}
      </div>
      {replyVisible && (
        <div className="reply-box">
          <div className="reply-header">
            <img 
              src={ownerData?.img || "../img/person.jpg"} 
              alt="Owner" 
              className="owner-avatar"
            />
            <span className="owner-name">{ownerData?.username}</span>
          </div>
          <textarea 
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write your reply..."
            rows={3}
          />
          <button onClick={handleReplySubmit}>
            <Send className="send-icon" />
           
          </button>
        </div>
      )}
      {review.reply && (
        <div className="seller-reply">
          <div className="reply-header">
            <img 
              src={ownerData?.img || "../img/person.jpg"} 
              alt="Owner" 
              className="owner-avatar"
            />
            <div className="reply-info">
              <span className="owner-name">{ownerData?.username}</span>
              <span className="reply-date">
                {new Date(review.reply.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          <p className="reply-text">{review.reply.text}</p>
        </div>
      )}
      <hr />
    </div>
  );
};

export default Review;
