import React from "react";
import "./GigCard.scss";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

const GigCard = ({ item }) => {
  const { isPending, error, data } = useQuery({
    queryKey: ["gigUser"],
    queryFn: () =>
      newRequst.get(`/user/${item.userId}`).then((res) => {
        return res.data;
      }),
  });

  return (
    <Link to="/gig/123" className="link">
      <div className="gigCard">
        <img src={item.cover} alt="" />
        <div className="info">
          {isPending ? (
            "Loading.."
          ) : error ? (
            "Something Went Wrong"
          ) : (
            <div className="user">
              <img src={data.img || "../img/person.jpg"} alt="" />
              <span>{data.username}</span>
            </div>
          )}
          <p>{item.desc}</p>
          <div className="star">
            <span>&#9733;</span>
            <span>{item.star}</span>
          </div>
        </div>
        <div className="details">
          <span className="heart">&#x2764;</span>
          <div className="price">
            <span>starting at</span>
            <h2>&#x09F3;{item.price}</h2>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default GigCard;
