import React from "react";
import "./GigCard.scss";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../../pages/utils/newRequst";
import LoadingSpinner from "../loadingspinner/LoadingSpinner";

const GigCard = ({ item }) => {
  const navigate = useNavigate();

  const { isPending, error, data } = useQuery({
    queryKey: ["gigUser", item.userId],
    queryFn: () =>
      newRequst.get(`/users/${item.userId}`).then((res) => {
        return res.data;
      }),
    enabled: !!item.userId,
  });

  const handleProfileClick = (e, userId) => {
    e.preventDefault();
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!currentUser) {
      alert("Please log in first to view seller profile.");
      navigate("/login", {
        state: { from: `/profile/${userId}` },
      });
      return;
    }

    navigate(`/profile/${userId}`);
  };

  return (
    <div className="gigCard">
      <Link to={`/gig/${item._id}`} className="link image-container">
        <img src={item.cover} alt={item.title} />
      </Link>

      <div className="info">
        {isPending ? (
          <LoadingSpinner />
        ) : error ? (
          "Something Went Wrong"
        ) : (
          <>
            <div className="user">
              <img src={data.img || "/img/person.jpg"} alt="" />
              <a
                href={`/profile/${data._id}`}
                onClick={(e) => handleProfileClick(e, data._id)}
                className="username-link"
              >
                <span>{data.username}</span>
              </a>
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
