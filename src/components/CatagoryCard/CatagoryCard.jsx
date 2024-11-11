import React from "react";
import "./CatagoryCard.scss";
import { Link } from "react-router-dom";

const CatagoryCard = ({item}) => {
  return (
    <Link to="/gigs?cat=design">
      <div className="CatagoryCard">
        <img src={item.img} alt="" />
        <span className="description">{item.desc}</span>
        <span className="title">{item.title}</span>
      </div>
    </Link>
  );
};

export default CatagoryCard;
