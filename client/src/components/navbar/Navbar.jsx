import React, { useState, useEffect, useRef } from "react";
import "./Navbar.scss";
import { Link, useLocation, useNavigate } from "react-router-dom";
import newRequst from "../../pages/utils/newRequst";
import { useQuery } from "@tanstack/react-query";

// Import icons from Material UI
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import PersonIcon from "@mui/icons-material/Person";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import ListAltIcon from "@mui/icons-material/ListAlt";
import EmailIcon from "@mui/icons-material/Email";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import BusinessIcon from "@mui/icons-material/Business";
import ExploreIcon from "@mui/icons-material/Explore";
import LanguageIcon from "@mui/icons-material/Language";
import SellIcon from "@mui/icons-material/Sell";
import CategoryIcon from "@mui/icons-material/Category";
import FavoriteBorderOutlinedIcon from "@mui/icons-material/FavoriteBorderOutlined";
import Badge from "@mui/material/Badge";
import FavoriteIcon from "@mui/icons-material/Favorite";

const Navbar = () => {
  const [active, setActive] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarUserOpen, setSidebarUserOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const { pathname } = useLocation();

  // Use localStorage directly
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  const navigate = useNavigate();
  const userOptionsRef = useRef(null);

  const { data: favCountData } = useQuery({
    queryKey: ["favouriteCount", currentUser?._id],
    queryFn: () =>
      currentUser
        ? newRequst.get("/favourites/count").then((res) => res.data.count)
        : Promise.resolve(0),
    enabled: !!currentUser,
    refetchInterval: 10000, // update every 10s
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: () => newRequst.get("/categories").then((res) => res.data),
  });

  useEffect(() => {
    const isActive = () => {
      setActive(window.scrollY > 0);
    };

    window.addEventListener("scroll", isActive);

    // Close the sidebar when clicking outside
    const handleClickOutside = (e) => {
      if (
        userOptionsRef.current &&
        !userOptionsRef.current.contains(e.target) &&
        e.target.closest(".user") === null // Prevent closing if click is inside the user area
      ) {
        setOpen(false);
      }
      if (
        menuOpen &&
        e.target.closest(".sidebar") === null &&
        e.target.closest(".hamburger") === null
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("scroll", isActive);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    try {
      await newRequst.post("/auth/logout");
      localStorage.removeItem("currentUser");
      navigate("/");
      setMenuOpen(false);
    } catch (err) {
      console.log(err);
    }
  };

  // Close sidebar when navigating
  const handleNavigation = () => {
    setMenuOpen(false);
    setSidebarUserOpen(false);
  };

  return (
    <>
      <div className={active || pathname !== "/" ? "navbar active" : "navbar"}>
        <div className="container">
          <div className="logo">
            <Link to="/" className="link">
              <img src="/img/SkillBazaar4.png" alt="SkillBazaar Logo" />
            </Link>
          </div>
          <div className="links">
            <span>English</span>
            {!currentUser?.isSeller && currentUser && <span>Become a Seller</span>}

            {!currentUser?.isSeller && currentUser && (
              <div
                className="navbar-fav-icon"
                onClick={() => navigate("/favourites")}
                title="Favourites"
              >
                <Badge
                  badgeContent={favCountData || 0}
                  color="error"
                  overlap="circular"
                >
                  <FavoriteBorderOutlinedIcon />
                </Badge>
              </div>
            )}

            {currentUser ? (
              <div
                className="user"
                onClick={() => setOpen(!open)}
                ref={userOptionsRef}
              >
                <img src={currentUser.img || "/img/person.jpg"} alt="User" />

                <div className="username-area">
                  <span>{currentUser?.username}</span>
                  {open ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
                </div>

                {open && (
                  <div className="options">
                    {currentUser?.isSeller && (
                      <>
                        <Link to="/mygigs" className="link">
                          Gigs
                        </Link>
                        <Link to="/add" className="link">
                          Add New Gigs
                        </Link>
                      </>
                    )}
                    <Link to="/orders" className="link">
                      Orders
                    </Link>
                    <Link to="/messages" className="link">
                      Messages
                    </Link>
                    <Link to={`/profile/${currentUser._id}`} className="link">
                      Profile
                    </Link>
                    <Link to="/" className="link" onClick={handleLogout}>
                      Log Out
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="link">
                  Sign in
                </Link>
                <Link to="/register" className="link">
                  <button>Join</button>
                </Link>
              </>
            )}
          </div>

          {/* Hamburger Icon */}
          <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </div>
        </div>
      </div>

      {/* Enhanced Sidebar */}
      <div className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="sidebar-content">
          {currentUser ? (
            <div className="sidebar-user">
              <div
                className="user-header"
                onClick={() => setSidebarUserOpen(!sidebarUserOpen)}
              >
                <div className="user-info">
                  <img src={currentUser.img || "/img/person.jpg"} alt="User" />
                  <Link
                    to={`/profile/${currentUser._id}`}
                    className="username-link"
                  >
                    <span className="username">{currentUser?.username}</span>
                  </Link>
                </div>
                {sidebarUserOpen ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
              </div>

              <div className={`user-options ${sidebarUserOpen ? "open" : ""}`}>
                {currentUser?.isSeller && (
                  <>
                    <Link
                      to="/mygigs"
                      className="sidebar-link"
                      onClick={handleNavigation}
                    >
                      <ShoppingBagIcon />
                      <span>My Gigs</span>
                    </Link>
                    <Link
                      to="/add"
                      className="sidebar-link"
                      onClick={handleNavigation}
                    >
                      <AddCircleOutlineIcon />
                      <span>Add New Gig</span>
                    </Link>
                  </>
                )}
                <Link
                  to="/orders"
                  className="sidebar-link"
                  onClick={handleNavigation}
                >
                  <ListAltIcon />
                  <span>Orders</span>
                </Link>
                <Link
                  to="/messages"
                  className="sidebar-link"
                  onClick={handleNavigation}
                >
                  <EmailIcon />
                  <span>Messages</span>
                </Link>

                <Link
                  to="/favourites"
                  className="sidebar-link"
                  onClick={handleNavigation}
                >
                  <FavoriteBorderOutlinedIcon />
                  <span>Favourites</span>
                </Link>

                <Link
                  to={`/profile/${currentUser._id}`}
                  className="sidebar-link"
                  onClick={handleNavigation}
                >
                  <PersonIcon />
                  <span>Profile</span>
                </Link>
                <Link to="/" className="sidebar-link" onClick={handleLogout}>
                  <ExitToAppIcon />
                  <span>Log Out</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="sidebar-auth">
              <Link
                to="/login"
                className="sidebar-link"
                onClick={handleNavigation}
              >
                <PersonIcon />
                <span>Sign In</span>
              </Link>
              <Link
                to="/register"
                className="sidebar-btn"
                onClick={handleNavigation}
              >
                Join
              </Link>
            </div>
          )}

          <div className="sidebar-divider"></div>

          <div className="sidebar-menu">
            {!currentUser?.isSeller && (
              <Link
                to="/register?seller=true"
                className="sidebar-link"
                onClick={handleNavigation}
              >
                <SellIcon />
                <span>Become a Seller</span>
              </Link>
            )}
            <Link
              to="/business"
              className="sidebar-link"
              onClick={handleNavigation}
            >
              <BusinessIcon />
              <span>Business</span>
            </Link>
            <Link
              to="/explore"
              className="sidebar-link"
              onClick={handleNavigation}
            >
              <ExploreIcon />
              <span>Explore</span>
            </Link>
            <div className="sidebar-link">
              <LanguageIcon />
              <span>English</span>
            </div>
          </div>

          {/* Categories Section with Expand/Collapse */}
          <div className="sidebar-divider"></div>
          <div
            className="sidebar-category-header"
            onClick={() => setCategoriesOpen(!categoriesOpen)}
          >
            <div className="header-content">
              <CategoryIcon />
              <h3>Categories</h3>
            </div>
            {categoriesOpen ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
          </div>

          <div className={`sidebar-categories ${categoriesOpen ? "open" : ""}`}>
            {categoriesLoading ? (
              <div className="loading-categories">Loading categories...</div>
            ) : categories?.map((category) => (
              <Link
                key={category._id}
                to={`/gigs?cat=${encodeURIComponent(category.name)}`}
                className="sidebar-category"
                onClick={handleNavigation}
              >
                <div className="category-item">
                  <div className="category-image">
                    <img src={category.image} alt={category.name} />
                  </div>
                  <div className="category-info">
                    <span className="category-title">{category.name}</span>
                    <span className="category-desc">{category.title}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
