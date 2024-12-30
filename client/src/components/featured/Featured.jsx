import React, { useState, useCallback, useEffect, useRef } from "react";
import "./Featured.scss";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import debounce from "lodash.debounce";

const Featured = () => {
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isFocused, setIsFocused] = useState(false); // For toggling suggestions visibility
  const suggestionsRef = useRef(null);
  const navigate = useNavigate();

  const fetchSuggestions = useCallback(
    debounce(async (query) => {
      if (query.length > 0) {
        const response = await axios.get(`/api/search/suggestions?q=${query}`);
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

  // Hide suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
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
      <div className="container">
        <div className="left">
          <h1>
            Find the perfect free-<span>ল্যান্স</span> services for your business
          </h1>
          <div className="search" ref={suggestionsRef}>
            <div className="searchInput">
              <i className="fas fa-search"></i>
              <input
                type="text"
                placeholder="Try building mobile app"
                onChange={(e) => setInput(e.target.value)}
                value={input}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)} // Optional, but handled by `handleClickOutside`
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
            <span>popular:</span>
            <button>Web Design</button>
            <button>WordPress</button>
            <button>Logo Design</button>
            <button>AI Services</button>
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
