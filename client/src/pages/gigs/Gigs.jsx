import React, { useRef, useState, useEffect } from "react";
import "./Gigs.scss";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import NavigateBeforeIcon from "@mui/icons-material/NavigateBefore";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";

import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner.jsx";
import GigCard from "../../components/gigCard/GigCard.jsx";
import newRequst from "../utils/newRequst.js";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";

const Gigs = () => {
  const { search } = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(search);
  const category = params.get("cat");
  const searchTerm = params.get("search");
  const initialSort = params.get("sort");

  const [sort, setSort] = useState(
    ["newest", "best_selling", "popular"].includes(initialSort)
      ? initialSort
      : "best_selling"
  );
  const [open, setOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(searchTerm || "");
  const [appliedMin, setAppliedMin] = useState("");
  const [appliedMax, setAppliedMax] = useState("");
  const minRef = useRef();
  const maxRef = useRef();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    setSearchInput(searchTerm || "");
  }, [searchTerm]);

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () => newRequst.get("/categories").then((res) => res.data),
    refetchOnWindowFocus: false,
  });

  const { isLoading, error, data } = useQuery({
    queryKey: ["gigs", sort, appliedMin, appliedMax, category, searchTerm],
    queryFn: async () => {
      let url = `/gigs?`;

      if (searchTerm) url += `search=${encodeURIComponent(searchTerm)}&`;
      if (category) url += `category=${encodeURIComponent(category)}&`;
      if (sort) url += `sort=${sort}&`;
      if (appliedMin) url += `min=${appliedMin}&`;
      if (appliedMax) url += `max=${appliedMax}&`;

      url = url.replace(/&$/, "");

      const response = await newRequst.get(url);
      return response.data;
    },
    refetchOnWindowFocus: false,
    enabled: true,
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [category, searchTerm, appliedMin, appliedMax]);

  const updateUrlParams = (nextCat, nextSearch) => {
    const next = new URLSearchParams();
    if (nextCat) next.set("cat", nextCat);
    if (nextSearch) next.set("search", nextSearch);
    const qs = next.toString();
    navigate(qs ? `/gigs?${qs}` : "/gigs");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateUrlParams(category, searchInput.trim());
  };

  const handleCategorySelect = (catName) => {
    updateUrlParams(catName, searchTerm);
  };

  const reSort = (type) => {
    if (!["newest", "best_selling", "popular"].includes(type)) {
      return;
    }
    setSort(type);
    setOpen(false);
    setCurrentPage(1);
  };

  const apply = () => {
    const min = minRef.current?.value?.trim() || "";
    const max = maxRef.current?.value?.trim() || "";

    if ((min && isNaN(min)) || (max && isNaN(max))) {
      alert("Please enter valid numbers for min and max.");
      return;
    }

    setAppliedMin(min);
    setAppliedMax(max);
    setCurrentPage(1);
  };

  const applyPresetBudget = (min, max) => {
    if (minRef.current) minRef.current.value = min;
    if (maxRef.current) maxRef.current.value = max;
    setAppliedMin(min);
    setAppliedMax(max);
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    if (minRef.current) minRef.current.value = "";
    if (maxRef.current) maxRef.current.value = "";
    setAppliedMin("");
    setAppliedMax("");
    setSearchInput("");
    setSort("best_selling");
    navigate("/gigs");
  };

  const hasActiveFilters = Boolean(
    category || searchTerm || appliedMin || appliedMax
  );

  const totalPages = data ? Math.ceil(data.length / itemsPerPage) : 0;
  const currentItems = data?.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="gigs">
      <div className="container">
        <div className="page-header">
          <div className="header-top-row">
            <div>
              <div className="breadcrumbs">
                <Link to="/" className="link">
                  SkillBazaar
                </Link>
                <span>/</span>
                <span>
                  {category ||
                    (searchTerm ? `Search: "${searchTerm}"` : "All Gigs")}
                </span>
              </div>
              <h1>
                {category ||
                  (searchTerm ? `Results for "${searchTerm}"` : "All Gigs")}
              </h1>
              <p className="subtitle">
                Explore the boundaries of{" "}
                {category?.toLowerCase() || "freelancing"} with vetted talent
              </p>
            </div>

            {Array.isArray(data) && (
              <div className="results-badge">
                <strong>{data.length}</strong>{" "}
                {data.length === 1 ? "service" : "services"} available
              </div>
            )}
          </div>

          {/* Inline Search & Category Quick Chips */}
          <div className="discovery-controls">
            <form className="inline-search" onSubmit={handleSearchSubmit}>
              <SearchIcon className="search-icon" fontSize="small" />
              <input
                type="text"
                placeholder="Search gigs by title, skill, or seller..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              {searchInput && (
                <button
                  type="button"
                  className="clear-input-btn"
                  onClick={() => {
                    setSearchInput("");
                    if (searchTerm) updateUrlParams(category, "");
                  }}
                  aria-label="Clear search"
                >
                  <CloseIcon fontSize="small" />
                </button>
              )}
              <button type="submit" className="search-submit-btn">
                Search
              </button>
            </form>

            {Array.isArray(categories) && categories.length > 0 && (
              <div className="category-pills-row">
                <button
                  type="button"
                  className={`cat-pill ${!category ? "active" : ""}`}
                  onClick={() => handleCategorySelect(null)}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    type="button"
                    key={cat._id}
                    className={`cat-pill ${
                      category?.toLowerCase() === cat.name.toLowerCase()
                        ? "active"
                        : ""
                    }`}
                    onClick={() => handleCategorySelect(cat.name)}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="menu">
          <div className="left">
            <span className="filter-label">Budget (&#x09F3;)</span>
            <div className="budget-inputs">
              <input
                type="text"
                placeholder="Min"
                ref={minRef}
                onKeyDown={(e) => e.key === "Enter" && apply()}
              />
              <span className="dash">–</span>
              <input
                type="text"
                placeholder="Max"
                ref={maxRef}
                onKeyDown={(e) => e.key === "Enter" && apply()}
              />
            </div>
            <button type="button" onClick={apply}>
              Apply
            </button>

            <div className="budget-presets">
              <button
                type="button"
                className={appliedMin === "" && appliedMax === "1000" ? "active" : ""}
                onClick={() => applyPresetBudget("", "1000")}
              >
                Under &#x09F3;1k
              </button>
              <button
                type="button"
                className={
                  appliedMin === "1000" && appliedMax === "5000" ? "active" : ""
                }
                onClick={() => applyPresetBudget("1000", "5000")}
              >
                &#x09F3;1k–5k
              </button>
              <button
                type="button"
                className={appliedMin === "5000" && appliedMax === "" ? "active" : ""}
                onClick={() => applyPresetBudget("5000", "")}
              >
                &#x09F3;5k+
              </button>
            </div>
          </div>

          <div className="right">
            {hasActiveFilters && (
              <button
                type="button"
                className="clear-filters-btn"
                onClick={clearAllFilters}
              >
                <CloseIcon sx={{ fontSize: 15 }} /> Clear filters
              </button>
            )}

            <span className="sortBy">Sort by</span>
            <button
              type="button"
              className="sortType"
              onClick={() => setOpen(!open)}
            >
              <span>
                {sort === "best_selling"
                  ? "Best Selling"
                  : sort === "newest"
                  ? "Newest"
                  : "Popular"}
              </span>
              <KeyboardArrowDownIcon fontSize="small" />
            </button>
            {open && (
              <div className="rightMenu">
                <span
                  className={sort === "newest" ? "selected" : ""}
                  onClick={() => reSort("newest")}
                >
                  Newest
                </span>
                <span
                  className={sort === "best_selling" ? "selected" : ""}
                  onClick={() => reSort("best_selling")}
                >
                  Best Selling
                </span>
                <span
                  className={sort === "popular" ? "selected" : ""}
                  onClick={() => reSort("popular")}
                >
                  Popular
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="cards">
          {isLoading ? (
            <div className="grid-state">
              <LoadingSpinner />
            </div>
          ) : error ? (
            <div className="grid-state error">
              Something went wrong while loading gigs.
            </div>
          ) : Array.isArray(currentItems) && currentItems.length > 0 ? (
            currentItems.map((gig) => <GigCard key={gig._id} item={gig} />)
          ) : (
            <div className="grid-state empty">
              <p>No gigs found matching your criteria.</p>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="empty-reset-btn"
                  onClick={clearAllFilters}
                >
                  Reset all filters
                </button>
              )}
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <button
              className={`navigationButton ${
                currentPage === 1 ? "disabled" : ""
              }`}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              <NavigateBeforeIcon /> Prev
            </button>

            <div className="pageNumbers">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  type="button"
                  key={i + 1}
                  className={`pageNumber ${
                    currentPage === i + 1 ? "active" : ""
                  }`}
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button
              className={`navigationButton ${
                currentPage === totalPages ? "disabled" : ""
              }`}
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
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
