import React, { useState, useEffect } from "react";
import "./Navbar.scss";
import { Link, useLocation, useNavigate } from "react-router-dom";
import newRequst from "../../pages/utils/newRequst";
import { useQuery } from "@tanstack/react-query";

import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import PersonIcon from "@mui/icons-material/Person";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EmailIcon from "@mui/icons-material/Email";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import SellIcon from "@mui/icons-material/Sell";
import CategoryIcon from "@mui/icons-material/Category";
import FavoriteBorderOutlinedIcon from "@mui/icons-material/FavoriteBorderOutlined";
import Badge from "@mui/material/Badge";

const Navbar = () => {
  const [active, setActive] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarUserOpen, setSidebarUserOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const { pathname } = useLocation();
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  const navigate = useNavigate();

  const { data: favCountData } = useQuery({
    queryKey: ["favouriteCount", currentUser?._id],
    queryFn: () =>
      currentUser
        ? newRequst.get("/favourites/count").then((res) => res.data.count)
        : Promise.resolve(0),
    enabled: !!currentUser,
    refetchInterval: 10000,
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: () => newRequst.get("/categories").then((res) => res.data),
  });

  useEffect(() => {
    const isActive = () => {
      setActive(window.scrollY > 12);
    };

    isActive();
    window.addEventListener("scroll", isActive);

    const handleClickOutside = (e) => {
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
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    try {
      await newRequst.post("/auth/logout");
      localStorage.removeItem("currentUser");
      localStorage.removeItem("token");
      navigate("/");
      setMenuOpen(false);
    } catch (err) {
      console.log(err);
    }
  };

  const handleNavigation = () => {
    setMenuOpen(false);
    setSidebarUserOpen(false);
  };

  return (
    <>
      <header className={active || pathname !== "/" ? "navbar active" : "navbar"}>
        <div className="container">
          <div className="logo">
            <Link to="/" className="link">
              <img src="/img/SkillBazaar4.png" alt="SkillBazaar Logo" />
            </Link>
          </div>

          <nav className="links">
            <Link to="/gigs" className="link nav-text-link">
              Explore
            </Link>

            {currentUser ? (
              <div className="nav-icon-actions">
                {currentUser.isSeller && (
                  <>
                    <Link
                      to="/mygigs"
                      className="navbar-icon-btn"
                      title="My Gigs"
                      aria-label="My Gigs"
                    >
                      <ShoppingBagOutlinedIcon fontSize="small" />
                    </Link>
                    <Link
                      to="/add"
                      className="navbar-icon-btn"
                      title="Add New Gig"
                      aria-label="Add New Gig"
                    >
                      <AddCircleOutlineIcon fontSize="small" />
                    </Link>
                  </>
                )}

                {!currentUser.isSeller && (
                  <button
                    type="button"
                    className="navbar-icon-btn"
                    onClick={() => navigate("/favourites")}
                    title="Favourites"
                    aria-label="Favourites"
                  >
                    <Badge
                      badgeContent={favCountData || 0}
                      color="error"
                      overlap="circular"
                    >
                      <FavoriteBorderOutlinedIcon fontSize="small" />
                    </Badge>
                  </button>
                )}

                <Link
                  to="/messages"
                  className="navbar-icon-btn"
                  title="Messages"
                  aria-label="Messages"
                >
                  <MailOutlineIcon fontSize="small" />
                </Link>

                <Link
                  to={`/profile/${currentUser._id}`}
                  className="navbar-icon-btn navbar-profile-btn"
                  title={`Profile (${currentUser.username})`}
                  aria-label="Profile"
                >
                  {currentUser.img ? (
                    <img src={currentUser.img} alt={currentUser.username} />
                  ) : (
                    <PersonOutlineIcon fontSize="small" />
                  )}
                </Link>

                <button
                  type="button"
                  className="navbar-icon-btn logout-btn"
                  onClick={handleLogout}
                  title="Log Out"
                  aria-label="Log Out"
                >
                  <ExitToAppIcon fontSize="small" />
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="link nav-text-link">
                  Sign in
                </Link>
                <Link to="/register" className="link">
                  <button className="join-btn">Join</button>
                </Link>
              </>
            )}
          </nav>

          <button
            type="button"
            className="hamburger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} />
      )}

      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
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
                    onClick={handleNavigation}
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
                  to="/messages"
                  className="sidebar-link"
                  onClick={handleNavigation}
                >
                  <EmailIcon />
                  <span>Messages</span>
                </Link>
                {!currentUser.isSeller && (
                  <Link
                    to="/favourites"
                    className="sidebar-link"
                    onClick={handleNavigation}
                  >
                    <FavoriteBorderOutlinedIcon />
                    <span>Favourites</span>
                  </Link>
                )}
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
                Join SkillBazaar
              </Link>
            </div>
          )}

          <div className="sidebar-divider" />

          <div className="sidebar-menu">
            <Link to="/gigs" className="sidebar-link" onClick={handleNavigation}>
              <ShoppingBagIcon />
              <span>Explore Gigs</span>
            </Link>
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
          </div>

          <div className="sidebar-divider" />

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
            ) : (
              categories?.map((category) => (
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
              ))
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

export default Navbar;
