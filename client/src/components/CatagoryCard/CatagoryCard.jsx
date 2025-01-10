import React from "react";
import './CatagoryCard.scss';
import { Link } from "react-router-dom";

const CatagoryCard = ({ item }) => {
  return (
    <div className="cards-container">
      <Link to={`/gigs?cat=${item.cat}`}>
        <div className="CatagoryCard">
          <img src={item.img} alt="" />
          <div className="overlay"></div> {/* Add overlay div */}
          <div className="text-container">
            <span className="description">{item.desc}</span>
            <span className="title">{item.title}</span>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default CatagoryCard;
