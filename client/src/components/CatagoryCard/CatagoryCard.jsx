import React, { useState } from "react";
import './CatagoryCard.scss';
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../../pages/utils/newRequst";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

const CatagoryCard = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const cardsPerPage = 6;

  const { data: categories, isLoading, error } = useQuery({
    queryKey: ["categories"],
    queryFn: () => newRequst.get("/categories").then((res) => res.data),
  });

  if (isLoading) return (
    <div className="loader-container">
      <div className="loader"></div>
    </div>
  );
  if (error) return <div>Error loading categories</div>;

  const indexOfLastCard = currentPage * cardsPerPage;
  const indexOfFirstCard = indexOfLastCard - cardsPerPage;
  const currentCategories = categories?.slice(indexOfFirstCard, indexOfLastCard);
  const totalPages = Math.ceil((categories?.length || 0) / cardsPerPage);

  return (
    <div className="category-wrapper">
      <div className="categories-grid">
        {currentCategories?.map((category) => (
          <Link 
            to={`/gigs?cat=${encodeURIComponent(category.name)}`} 
            className="card-link" 
            key={category._id}
          >
            <div className="CatagoryCard">
              <img src={category.image} alt={category.title} />
              <div className="overlay"></div>
              <div className="text-container">
                <span className="title">{category.name}</span>
                <span className="description">{category.title}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="navigation-container">
          <div className="pagination">
            <button
              onClick={() => setCurrentPage(prev => prev - 1)}
              disabled={currentPage === 1}
              className="arrow-btn"
            >
              <ArrowBackIcon />
            </button>

            <div className="page-dots">
              {[...Array(totalPages)].map((_, idx) => (
                <span
                  key={idx}
                  className={`dot ${currentPage === idx + 1 ? "active" : ""}`}
                  onClick={() => setCurrentPage(idx + 1)}
                />
              ))}
            </div>

            <button
              onClick={() => setCurrentPage(prev => prev + 1)}
              disabled={currentPage === totalPages}
              className="arrow-btn"
            >
              <ArrowForwardIcon />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CatagoryCard;
