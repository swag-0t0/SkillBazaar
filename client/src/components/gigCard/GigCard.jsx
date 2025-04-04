import React from "react";
import "./GigCard.scss";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../../pages/utils/newRequst";

const GigCard = ({ item }) => {
  const { isPending, error, data } = useQuery({
    queryKey: ["gigUser", item.userId],
    queryFn: () =>
      newRequst.get(`/users/${item.userId}`).then((res) => {
        return res.data;
      }),
    enabled: !!item.userId,
  });

  return (
    <div className="gigCard">
      <Link to={`/gig/${item._id}`} className="link image-container">
        <img src={item.cover} alt={item.title} />
      </Link>

      <div className="info">
        {isPending ? (
          "Loading.."
        ) : error ? (
          "Something Went Wrong"
        ) : (
          <>
            <div className="user">
              <img src={data.img || "/img/person.jpg"} alt="" />
              <Link to={`/profile/${data._id}`} className="username-link">
                <span>{data.username}</span>
              </Link>
            </div>
            <div className="star">
              <span>&#9733;</span>
              <span>
                {item.starNumber > 0
                  ? Math.round(item.totalStars / item.starNumber)
                  : "Not rated yet"}
              </span>
            </div>
            <Link to={`/gig/${item._id}`} className="link">
              <p className="category">{item.shortTitle || item.title}</p>
            </Link>
          </>
        )}
      </div>

      <div className="details">
        <span className="heart">&#x2764;</span>
        <div className="price">
          <span>starting at</span>
          <h2>&#x09F3;{item.price}</h2>
        </div>
      </div>
    </div>
  );
};

export default GigCard;
