import React, { useRef, useState, useEffect } from "react";
import "./Gigs.scss";
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';

import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner.jsx";
import GigCard from "../../components/gigCard/GigCard.jsx";
import newRequst from "../utils/newRequst.js";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";

const Gigs = () => {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const category = params.get("cat"); // Get category from URL parameter
  const searchTerm = params.get("search"); // <-- Read the search term
  const [sort, setSort] = useState("best_selling");
  const [open, setOpen] = useState(false);
  const minRef = useRef();
  const maxRef = useRef();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Add logging to debug parameters
  //console.log("Category from URL:", category);
  //console.log("Search term from URL:", searchTerm);

  const { isLoading, error, data, refetch } = useQuery({
    // Add searchTerm to the queryKey
    queryKey: ["gigs", sort, minRef.current?.value, maxRef.current?.value, category, searchTerm],
    queryFn: async () => {
      try {
        let url = `/gigs?`;

        // Add search term if present
        if (searchTerm) url += `search=${encodeURIComponent(searchTerm)}&`;
        // Ensure category is properly encoded in the URL
        if (category) url += `category=${encodeURIComponent(category)}&`;
        if (sort) url += `sort=${sort}&`;
        if (minRef.current?.value) url += `min=${minRef.current.value}&`;
        if (maxRef.current?.value) url += `max=${maxRef.current.value}&`; // Use & here

        
        url = url.replace(/&$/, '');

       // console.log("Fetching URL:", url);
        const response = await newRequst.get(url);
       // console.log("Response data:", response.data);
        return response.data;
      } catch (error) {
        console.error("Error fetching gigs:", error);
        throw error;
      }
    },
   
    refetchOnWindowFocus: false,
    enabled: true
  });

  // Add effect to reset page when category or searchTerm changes
  useEffect(() => {
    setCurrentPage(1);
  }, [category, searchTerm]); // Reset page on search term change too

  const reSort = (type) => {
    if (!["newest", "best_selling", "popular"].includes(type)) {
        console.error("Invalid sort type:", type);
        return;
    }
    setSort(type);
    setOpen(false);
    setCurrentPage(1);
  };

  const apply = () => {
    const min = minRef.current.value || 0;
    const max = maxRef.current.value || Infinity;
  
    if (isNaN(min) || isNaN(max)) {
      alert("Please enter valid numbers for min and max.");
      return;
    }
  
    refetch();
  };

  const totalPages = data ? Math.ceil(data.length / itemsPerPage) : 0;
  const currentItems = data?.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="gigs">
      <div className="container">
        <span className="breadcrumbs">
          SkillBazzaar {category && `> ${category}`}
        </span>
        <h1>{category || "All Gigs"}</h1>
        <p>Explore the boundaries of {category?.toLowerCase() || "freelancing"}</p>
        <div className="menu">
          <div className="left">
            <span>budget</span>
            <input type="text" placeholder="min" ref={minRef} />
            <input type="text" placeholder="max" ref={maxRef} />
            <button onClick={apply}>Apply</button>
          </div>
          <div className="right">
            <span className="sortBy">Sort By:</span>
            <span className="sortType" onClick={() => setOpen(!open)}>
              {sort === "best_selling"
                ? "Best Selling"
                : sort === "newest"
                ? "Newest"
                : "Popular"}
            </span>
            {open && (
              <div className="rightMenu">
                <span onClick={() => reSort("newest")}>Newest</span>
                <span onClick={() => reSort("best_selling")}>Best Selling</span>
                <span onClick={() => reSort("popular")}>Popular</span>
              </div>
            )}
          </div>
        </div>

        <div className="cards">
          {isLoading
            ? (<LoadingSpinner />)
            : error
            ? "Something Went Wrong"
            :  Array.isArray(currentItems) ? (
              currentItems.map((gig) => <GigCard key={gig._id} item={gig} />)
            ) : (
              "No data available"
            )}

        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <button 
              className={`navigationButton ${currentPage === 1 ? 'disabled' : ''}`}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            >
              <NavigateBeforeIcon /> Prev
            </button>
            
            <div className="pageNumbers">
              {[...Array(totalPages)].map((_, i) => (
                <div 
                  key={i + 1}
                  className={`pageNumber ${currentPage === i + 1 ? 'active' : ''}`}
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </div>
              ))}
            </div>

            <button 
              className={`navigationButton ${currentPage === totalPages ? 'disabled' : ''}`}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            >
              Next <NavigateNextIcon />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Gigs;
