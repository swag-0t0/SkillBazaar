import React from "react";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../utils/newRequst";
import GigCard from "../../components/gigCard/GigCard";
import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner";
import "./Favourites.scss";

const Favourites = () => {
  const { isLoading, error, data } = useQuery({
    queryKey: ["favourites"],
    queryFn: () => newRequst.get("/favourites").then((res) => res.data),
  });

  return (
    <div className="favourites-page">
      <div className="container">
        <div className="fav-header">
          <h1>Your Favourite Gigs</h1>
          <p>Services you&apos;ve saved to revisit or order later</p>
        </div>

        {isLoading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="state-box error">Something went wrong!</div>
        ) : data?.length === 0 ? (
          <div className="empty-message">
            Your favourites list is empty. Tap the heart on any gig to save it here.
          </div>
        ) : (
          <div className="gigs-grid">
            {data?.map((fav) => (
              <GigCard key={fav.gigId._id} item={fav.gigId} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favourites;
