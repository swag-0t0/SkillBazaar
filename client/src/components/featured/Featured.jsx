import React, { useState, useCallback, useEffect, useRef } from "react";
import "./Featured.scss";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import debounce from "lodash.debounce";
import LoadingSpinner from "../loadingspinner/LoadingSpinner";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import BoltOutlinedIcon from "@mui/icons-material/BoltOutlined";
import ChatOutlinedIcon from "@mui/icons-material/ChatOutlined";

const Featured = () => {
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [popularCategories, setPopularCategories] = useState([]);
  const [isFocused, setIsFocused] = useState(false);
  const suggestionsRef = useRef(null);
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  const fetchSuggestions = useCallback(
    debounce(async (query) => {
      if (query.length > 0) {
        try {
          const response = await axios.get(
            `${import.meta.env.VITE_SERVER_URL}/api/suggestions?q=${query}`
          );
          setSuggestions(response.data);
        } catch (err) {
          setSuggestions([]);
        }
      } else {
        setSuggestions([]);
      }
    }, 300),
    []
  );

  useEffect(() => {
    fetchSuggestions(input);
  }, [input, fetchSuggestions]);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    navigate(`/gigs?search=${encodeURIComponent(input)}`);
  };

  const handleSuggestionClick = (suggestion) => {
    setInput(suggestion);
    setIsFocused(false);
    navigate(`/gigs?search=${encodeURIComponent(suggestion)}`);
  };

  const handleCategoryClick = (catagory) => {
    navigate(`/gigs?cat=${encodeURIComponent(catagory)}`);
  };

  useEffect(() => {
    const fetchPopularCategories = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_SERVER_URL}/api/orders/popular-categories`
        );
        setPopularCategories(response.data);
      } catch (error) {
        console.error("Error fetching popular categories:", error);
      }
    };
    fetchPopularCategories();
  }, []);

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
    <section className="featured">
      <video
        src="/img/background.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="featured-video"
      />
      <div className="featured-scrim" />

      <div className="container">
        <div className="left">
          <div className="hero-badge">
            <span className="dot" />
            Bangladesh&apos;s Modern Freelance Marketplace
          </div>

          <h1>
            Find the perfect{" "}
            <span className="highlight">free-ল্যান্স</span> services for your
            business
          </h1>

          <p className="hero-subtitle">
            Hire vetted Bangladeshi developers, designers, and creators with
            transparent BDT pricing, real-time Messenger chat, and instant PDF
            receipts.
          </p>

          <form className="search" ref={suggestionsRef} onSubmit={handleSubmit}>
            <div className="searchInput">
              <i className="fas fa-search" />
              <input
                type="text"
                placeholder="Search gigs by seller, title, or category..."
                onChange={(e) => setInput(e.target.value)}
                value={input}
                onFocus={() => setIsFocused(true)}
              />
            </div>
            <button type="submit">Search</button>

            {isFocused && suggestions.length > 0 && (
              <div className="suggestions">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="suggestion"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSuggestionClick(suggestion);
                    }}
                  >
                    <i className="fas fa-search" />
                    <span>{suggestion}</span>
                  </div>
                ))}
              </div>
            )}
          </form>

          <div className="popular">
            <span className="popular-label">Popular:</span>
            {popularCategories.length > 0 ? (
              <div className="popular-chips">
                {popularCategories.map((category, index) => (
                  <button
                    type="button"
                    key={index}
                    onClick={() => handleCategoryClick(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            ) : (
              <span className="popular-loading">
                <LoadingSpinner />
              </span>
            )}
          </div>

          <div className="hero-actions">
            <Link to="/gigs" className="hero-primary-link">
              Explore Marketplace <i className="fas fa-arrow-right" />
            </Link>
            <Link
              to={currentUser?.isSeller ? "/add" : "/register?seller=true"}
              className="hero-secondary-link"
            >
              {currentUser?.isSeller ? "Post a New Gig" : "Become a Seller"}
            </Link>
          </div>
        </div>

        <div className="right">
          <div className="hero-visual-stage">
            <div className="stage-glow" />
            <img src="/img/header1.png" alt="SkillBazaar talent showcase" />

            <div className="floating-card card-top">
              <div className="fc-icon">
                <VerifiedUserOutlinedIcon fontSize="small" />
              </div>
              <div>
                <strong>Verified Local Talent</strong>
                <span>Rated by real buyers</span>
              </div>
            </div>

            <div className="floating-card card-mid">
              <div className="fc-icon">
                <ChatOutlinedIcon fontSize="small" />
              </div>
              <div>
                <strong>Real-Time Messenger</strong>
                <span>Chat &amp; share files directly</span>
              </div>
            </div>

            <div className="floating-card card-bottom">
              <div className="fc-icon">
                <BoltOutlinedIcon fontSize="small" />
              </div>
              <div>
                <strong>Fast Local Checkout</strong>
                <span>bKash, Nagad &amp; SSLCommerz</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Featured;
