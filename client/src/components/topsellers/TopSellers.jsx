import React from "react";
import { useQuery } from "@tanstack/react-query";
import ProjectCard from "../ProjectCard/ProjectCard.jsx";
import newRequest from "../../utils/newRequest.js";
import "./TopSellers.scss";

const fetchTopSellers = async () => {
  const { data } = await newRequest.get("/gigs/top-rated-sellers");
  return data.map(seller => ({
    id: seller._id,
    username: seller.username,
    avatar: seller.img,
    rating: (seller.totalStars / seller.starNumber).toFixed(1),
    reviewCount: seller.starNumber,
    totalSales: seller.sales,
    successRate: ((seller.sales / (seller.sales + 1)) * 100).toFixed(0)
  }));
};

const TopSellers = () => {
  const { data: topSellers, isLoading, error } = useQuery({
    queryKey: ['topSellers'],
    queryFn: fetchTopSellers,
    staleTime: 300000, // Data stays fresh for 5 minutes
    cacheTime: 3600000, // Cache persists for 1 hour
  });

  console.log("Query Data:", topSellers); // Debug log

  if (isLoading) return <div>Loading top sellers...</div>;
  if (error) return <div>Error loading sellers: {error.message}</div>;

  return (
    <div className="top-sellers-container">
      <h2>Top Rated Sellers</h2>
      <div className="top-sellers-grid">
        {topSellers?.map((seller) => (
          <ProjectCard key={seller.id} seller={seller} />
        ))}
      </div>
    </div>
  );
};

export default TopSellers;