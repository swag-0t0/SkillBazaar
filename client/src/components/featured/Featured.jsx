import React, { useState, useCallback, useEffect, useRef } from "react";
import "./Featured.scss";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import debounce from "lodash.debounce";
import LoadingSpinner from "../loadingspinner/LoadingSpinner";

const Featured = () => {
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [popularCategories, setPopularCategories] = useState([]); // State for popular categories
  const [isFocused, setIsFocused] = useState(false); // For toggling suggestions visibility
  const suggestionsRef = useRef(null);
  const navigate = useNavigate();

  const fetchSuggestions = useCallback(
    debounce(async (query) => {
      if (query.length > 0) {
        const response = await axios.get(`${import.meta.env.VITE_SERVER_URL}/api/suggestions?q=${query}`);
        setSuggestions(response.data);
      } else {
        setSuggestions([]);
      }
    }, 300),
    []
  );

  useEffect(() => {
    fetchSuggestions(input);
  }, [input, fetchSuggestions]);

  const handleSubmit = () => {
    navigate(`/gigs?search=${input}`);
  };

  const handleSuggestionClick = (suggestion) => {
    setInput(suggestion);
    navigate(`/gigs?search=${suggestion}`);
  };

  // Modified: Navigate using the 'cat' parameter for category filtering
  const handleCategoryClick = (catagory) => {
    // We don't need to set the input field when clicking a category filter
    // setInput(catagory);
    navigate(`/gigs?cat=${encodeURIComponent(catagory)}`); // Use 'cat' parameter
  };

  useEffect(() => {
    const fetchPopularCategories = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_SERVER_URL}/api/orders/popular-categories`
        );
       // console.log(response.data);
        setPopularCategories(response.data);
      } catch (error) {
        console.error("Error fetching popular categories:", error);
      }
    };
    fetchPopularCategories();
  }, []);

  // Hide suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target)
      ) {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="featured">
      <video src="../../../img/background.mp4" autoPlay loop muted className="featured-video"></video>
      <div className="container">
        <div className="left">
          <h1>
            Find the perfect free-<span>ল্যান্স</span> services for your
            business
          </h1>

          
          <div className="search" ref={suggestionsRef}>
            <div className="searchInput">
              <i className="fas fa-search"></i>
              <input
                type="text"
                placeholder="Search gigs by Sellername/Title/Category"
                onChange={(e) => setInput(e.target.value)}
                value={input}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)} // Optional, but handled by handleClickOutside
              />
            </div>
            <button onClick={handleSubmit}>Search</button>  
            {isFocused && suggestions.length > 0 && (
              <div className="suggestions">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="suggestion"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="popular">
            <span>Popular:</span>
            {popularCategories.length > 0 ? (
              popularCategories.map((category, index) => (
                <button
                  key={index}
                  onClick={() => handleCategoryClick(category)}
                >
                  {category}
                </button>
              ))
            ) : (
              <span><LoadingSpinner/></span>
            )}
          </div>
        </div>
        <div className="right">
          <img src="./img/header1.png" alt="" />
        </div>
      </div>
    </div>
  );
};

export default Featured;
