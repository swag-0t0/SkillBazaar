import React from "react";
import './CatagoryCard.scss';
import { Link } from "react-router-dom";
import PropTypes from 'prop-types';

const CatagoryCard = ({ item }) => {
  if (!item) {
    return null;
  }

  return (
    <Link to={`/gigs?cat=${encodeURIComponent(item.title)}`} className="card-link">
      <div className="CatagoryCard">
        <img src={item.img} alt={item.title} />
        <div className="overlay"></div>
        <div className="text-container">
          <span className="title">{item.title}</span>
          <span className="description">{item.desc}</span>
        </div>
      </div>
    </Link>
  );
};

CatagoryCard.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.number,
    title: PropTypes.string.isRequired,
    desc: PropTypes.string.isRequired,
    img: PropTypes.string.isRequired
  }).isRequired
};

export default CatagoryCard;
