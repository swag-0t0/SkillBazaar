import React, { useState } from "react";
import "./Review.scss";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../../pages/utils/newRequst.js";

const Review = ({ review }) => {
  const { isLoading, error, data } = useQuery({
    queryKey: ["reviewUser", review.userId],
    queryFn: () =>
      newRequst.get(`/users/${review.userId}`).then((res) => {
        console.log(res.data)
        return res.data; // Ensure this data contains `isSeller`
        
      }),
  });

  const [replyVisible, setReplyVisible] = useState(false);

  const handleReplyClick = () => {
    setReplyVisible((prev) => !prev);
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
        <span className="like">
          <img
            src="https://img.icons8.com/forma-light/24/facebook-like.png"
            alt="Like"
          />
        </span>
        <span className="dislike">
          <img
            src="https://img.icons8.com/material-outlined/24/thumbs-down.png"
            alt="Dislike"
          />
        </span>
        {data?.isSeller && (
          <span className="reply" onClick={handleReplyClick}>
            Reply
          </span>
        )}
      </div>
      {replyVisible && (
        <div className="reply-box">
          <input type="text" placeholder="Write a reply..." />
          <button>Send</button>
        </div>
      )}
      <hr />
    </div>
  );
};

export default Review;
