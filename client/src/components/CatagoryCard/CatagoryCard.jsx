import React from "react";
import './CatagoryCard.scss';
import { Link } from "react-router-dom";

const CatagoryCard = ({ item }) => {
  // Add logging to debug category value
  console.log("Category being passed:", item.title);

  return (
    <Link to={`/gigs?cat=${encodeURIComponent(item.title)}`}>
      <div className="CatagoryCard">
        <img src={item.img} alt="" />
        <div className="overlay"></div> {/* Add overlay div */}
        <div className="text-container">
          <span className="description">{item.desc}</span>
          <span className="title">{item.title}</span>
        </div>
      </div>
    </Link>
  );
};

export default CatagoryCard;
