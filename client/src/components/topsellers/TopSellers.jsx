import React, { useState, useEffect } from "react";
import ProjectCard from "../ProjectCard/ProjectCard.jsx";
import Slide from "../Slide/Slide.jsx";
import newRequest from "../../pages/utils/newRequst.js";
import "./TopSellers.scss";
import LoadingSpinner from "../loadingspinner/LoadingSpinner.jsx";

const TopSellers = () => {
  const [topSellers, setTopSellers] = useState([]);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const getSlidesToShow = () => {
    const base =
      window.innerWidth <= 768
        ? 1
        : window.innerWidth <= 1024
        ? 2
        : window.innerWidth <= 1200
        ? 3
        : 4;
    return Math.max(1, Math.min(base, topSellers.length || 1));
  };

  const fetchTopSellers = async () => {
    try {
      setIsLoading(true);
      const { data } = await newRequest.get("/gigs/top-rated-sellers");

      const processedSellers = data.map((seller) => ({
        id: seller._id || seller.id,
        username: seller.username || "Unknown Seller",
        avatar: seller.avatar || "/img/person.jpg",
        rating: (seller.avgRating || seller.rating || 0).toString(),
        reviewCount: seller.totalReviews || seller.reviewCount || 0,
        totalSales: seller.totalSales || 0,
        successRate: seller.successRate
          ? String(seller.successRate)
          : ((seller.totalSales / (seller.totalSales + 1)) * 100).toFixed(0),
      }));

      const sortedSellers = processedSellers.sort((a, b) => {
        const rateA = parseFloat(a.successRate);
        const rateB = parseFloat(b.successRate);
        return rateB - rateA;
      });

      setTopSellers(sortedSellers);
    } catch (err) {
      console.error("Error fetching top sellers:", err);
      setError(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTopSellers();
  }, []);

  if (isLoading)
    return (
      <div className="top-sellers-container">
        <div className="loading">
          <LoadingSpinner />
        </div>
      </div>
    );
  if (error)
    return (
      <div className="top-sellers-container">
        <div className="error">Error loading top sellers</div>
      </div>
    );
  if (!topSellers.length) return null;

  return (
    <div className="top-sellers-container">
      <div className="sellers-header">
        <span className="section-eyebrow">Featured Talent</span>
        <h2>Top Rated Sellers</h2>
        <p>Work with our highest-rated specialists across completed projects</p>
      </div>

      {topSellers.length <= 3 ? (
        <div className="sellers-static-grid">
          {topSellers.map((seller) => (
            <div className="card-wrapper" key={seller.id}>
              <ProjectCard seller={seller} />
            </div>
          ))}
        </div>
      ) : (
        <Slide
          slidesToShow={getSlidesToShow()}
          arrowsScroll={1}
          autoplay={true}
          autoplaySpeed={3500}
        >
          {topSellers.map((seller) => (
            <div className="card-wrapper" key={seller.id}>
              <ProjectCard seller={seller} />
            </div>
          ))}
        </Slide>
      )}
    </div>
  );
};

export default TopSellers;
