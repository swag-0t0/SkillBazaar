import React from "react";
import "./Review.scss";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../../pages/utils/newRequst.js";

const Review = ({ review }) => {
  const { isLoading, error, data } = useQuery({
    queryKey: ["reviewUser", review.userId], // Include userId in the queryKey
    queryFn: () =>
      newRequst.get(`/users/${review.userId}`).then((res) => {
        return res.data;
      }),
  });

  return (
    <div className="review">
      {isLoading ? (
        "Loading"
      ) : error ? (
        "Error Here!"
      ) : (
        <div className="user">
          <img src={data.img || "../img/person.jpg"} alt="" />
          <div className="info">
            <span>{data.username}</span>
            <div className="country">
              <span>{data.country}</span>
              <img src="../img/flag.png" alt="" />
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
      <div className="helpful">
        <span>Helpful?</span>
        <span>&#128077;</span>
        <span>Yes</span>
        <span>&#128078;</span>
        <span>No</span>
      </div>
      <hr />
    </div>
  );
};

export default Review;
