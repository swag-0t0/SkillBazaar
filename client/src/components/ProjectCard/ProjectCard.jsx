import React from "react";
import "./ProjectCard.scss";
import StarIcon from "@mui/icons-material/Star";
import StarHalfIcon from "@mui/icons-material/StarHalf";
import StarOutlineIcon from "@mui/icons-material/StarOutline";
import { useNavigate } from "react-router-dom";

const ProjectCard = ({ seller }) => {
  const navigate = useNavigate();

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

  if (!seller) {
    return <div className="projectCard">No seller information available</div>;
  }

  const renderStars = (ratingStr) => {
    const rating = parseFloat(ratingStr || "0");
    const validRating = isNaN(rating) ? 0 : Math.max(0, Math.min(rating, 5));

    const fullStars = Math.floor(validRating);
    const halfStar = validRating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

    return (
      <div className="stars">
        {[...Array(fullStars)].map((_, index) => (
          <StarIcon
            key={`full-${index}`}
            className="star-icon filled"
            fontSize="small"
          />
        ))}

        {halfStar && (
          <StarHalfIcon
            key="half"
            className="star-icon half-filled"
            fontSize="small"
          />
        )}

        {[...Array(emptyStars)].map((_, index) => (
          <StarOutlineIcon
            key={`empty-${index}`}
            className="star-icon empty"
            fontSize="small"
          />
        ))}

        <span className="rating-value">({validRating.toFixed(1)})</span>
      </div>
    );
  };

  return (
    <div className="projectCard">
      <div className="card-image">
        <a
          href={`/profile/${seller.id}`}
          onClick={(e) => handleProfileClick(e, seller.id)}
        >
          <img
            src={seller.avatar || "/img/person.jpg"}
            alt={`${seller.username || "Seller"}'s avatar`}
          />
        </a>
        <span className="top-badge">Top Rated</span>
      </div>

      <div className="card-info">
        <div className="username-rating">
          <a
            href={`/profile/${seller.id}`}
            onClick={(e) => handleProfileClick(e, seller.id)}
            className="username-link"
          >
            <h3 className="username">{seller.username || "Unknown Seller"}</h3>
          </a>
          {renderStars(seller.rating)}
        </div>

        <div className="stats">
          <div className="stat-pill">
            <span className="stat-label">Confirmed Orders</span>
            <span className="stat-val">{seller.totalSales || 0}</span>
          </div>
          <div className="stat-pill">
            <span className="stat-label">Success Rate</span>
            <span className="stat-val">{seller.successRate || "0"}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
