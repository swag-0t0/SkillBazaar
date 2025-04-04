import React, { useEffect } from "react";
import "./ProjectCard.scss";
import StarIcon from '@mui/icons-material/Star';
import StarHalfIcon from '@mui/icons-material/StarHalf';
import StarOutlineIcon from '@mui/icons-material/StarOutline';
import { Link } from "react-router-dom";

const ProjectCard = ({ seller }) => {


  if (!seller) {
    return <div className="projectCard">No seller information available</div>;
  }
//  console.log("again checking seller", seller);
  const renderStars = (ratingStr) => {
    const rating = parseFloat(ratingStr || '0');
    const validRating = isNaN(rating) ? 0 : Math.max(0, Math.min(rating, 5));

    const fullStars = Math.floor(validRating);
    const halfStar = validRating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
  
    return (
      <div className="stars">
        {[...Array(fullStars)].map((_, index) => (
            <StarIcon key={`full-${index}`} className="star-icon filled" fontSize="small" />
          ))}

        {halfStar && (
          <StarHalfIcon key="half" className="star-icon half-filled" fontSize="small" />
        )}

        {[...Array(emptyStars)].map((_, index) => (
          <StarOutlineIcon key={`empty-${index}`} className="star-icon empty" fontSize="small" />
        ))}

        <span className="rating-value">
          ({validRating.toFixed(1)})
        </span>
      </div>
    );
  };

  return (
    <div className="projectCard">
      <div className="card-image">
        <Link to={`/profile/${seller.id}`}>
          <img
            src={seller.avatar || 'https://via.placeholder.com/150'}
            alt={`${seller.username || 'Seller'}'s avatar`}
          />
        </Link>
        </div>
      <div className="card-info">
        <div className="username-rating">
          <Link to={`/profile/${seller.id}`} className="username-link">
            <h3 className="username">{seller.username || 'Unknown Seller'}</h3>
          </Link>
          {renderStars(seller.rating)}
        </div>
        <div className="stats">
          <p className="sales">
            Total Sales: <span>{seller.totalSales || 0}</span>
          </p>
          <p className="success-rate">
            Success Rate: <span>{seller.successRate || '0'}%</span>
          </p>
      </div>
    </div>
    </div>
  );
};

export default ProjectCard;

