import React, { useState, useEffect } from "react";
import "./GigCard.scss";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import newRequst from "../../pages/utils/newRequst";
import LoadingSpinner from "../loadingspinner/LoadingSpinner";

const GigCard = ({ item }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  // Check if this gig is already a favourite
  const [isFavourite, setIsFavourite] = useState(false);

  // Fetch user's favourites on mount
  useEffect(() => {
    if (currentUser) {
      newRequst.get("/favourites").then((res) => {
        setIsFavourite(res.data.some((fav) => fav.gigId._id === item._id));
      });
    }
  }, [item._id, currentUser]);

  // Mutation to add favourite
  const addFavourite = useMutation({
    mutationFn: () => newRequst.post("/favourites/add", { gigId: item._id }),
    onSuccess: () => {
      setIsFavourite(true);
      queryClient.invalidateQueries(["favourites"]);
      queryClient.invalidateQueries(["favouriteCount", currentUser?._id]);
      alert("Added to favourites!");
    },
  });

  // Mutation to remove favourite
  const removeFavourite = useMutation({
    mutationFn: () => newRequst.post("/favourites/remove", { gigId: item._id }),
    onSuccess: () => {
      setIsFavourite(false);
      queryClient.invalidateQueries(["favourites"]);
      queryClient.invalidateQueries(["favouriteCount", currentUser?._id]);
      alert("Removed from favourites!");
    },
  });

  const handleHeartClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (!currentUser) {
      alert("Please log in to add favourites.");
      navigate("/login");
      return;
    }
    if (isFavourite) {
      removeFavourite.mutate();
    } else {
      addFavourite.mutate();
    }
  };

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
            <div className="top-row">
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
            </div>
            <Link to={`/gig/${item._id}`} className="link">
              <p className="category">{item.shortTitle || item.title}</p>
            </Link>
            <p className="desc">
              {item.desc.split(" ").slice(0, 15).join(" ")}...
            </p>
            <div className="order-proof-row">
              <span className="proof-pill">
                ✓ {data?.totalConfirmedOrders ?? item.sales ?? 0} seller confirmed
              </span>
              <span className="delivery-tag">
                {item.deliveryTime || 1}d delivery
              </span>
            </div>
          </>
        )}
      </div>

      <div className="details">
        <span
          className={`heart${isFavourite ? " favourite" : ""}`}
          onClick={handleHeartClick}
          title={isFavourite ? "Remove from favourites" : "Add to favourites"}
        >
          &#x2764;
        </span>
        <div className="price">
          <span>starting at</span>
          <h2>&#x09F3;{item.price}</h2>
        </div>
      </div>
    </div>
  );
};

export default GigCard;
