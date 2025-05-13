import React from "react";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../utils/newRequst";
import GigCard from "../../components/gigCard/GigCard";
import "./Favourites.scss";

const Favourites = () => {
  const { isLoading, error, data } = useQuery({
    queryKey: ["favourites"],
    queryFn: () =>
      newRequst.get("/favourites").then((res) => res.data),
  });

  return (
    <div className="favourites-page">
      <h1>Your Favourite Gigs</h1>
      {isLoading ? (
        <p>Loading...</p>
      ) : error ? (
        <p>Something went wrong!</p>
      ) : data?.length === 0 ? (
        <div className="empty-message">Favourite is empty now.</div>
      ) : (
        <div className="gigs-grid">
          {data?.map((fav) => (
            <GigCard key={fav.gigId._id} item={fav.gigId} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Favourites;