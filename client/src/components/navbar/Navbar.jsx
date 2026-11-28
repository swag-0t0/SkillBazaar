import React, { useState, useEffect, useRef } from "react";
import "./Navbar.scss";
import { Link, useLocation, useNavigate } from "react-router-dom";
import newRequst from "../../pages/utils/newRequst";
import { useQuery } from "@tanstack/react-query";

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
import SellIcon from "@mui/icons-material/Sell";
import CategoryIcon from "@mui/icons-material/Category";
import FavoriteBorderOutlinedIcon from "@mui/icons-material/FavoriteBorderOutlined";
import Badge from "@mui/material/Badge";

const Navbar = () => {
  const [active, setActive] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarUserOpen, setSidebarUserOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const { pathname } = useLocation();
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
        userOptionsRef.current &&
        !userOptionsRef.current.contains(e.target) &&
        e.target.closest(".user") === null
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
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    try {
      await newRequst.post("/auth/logout");
      localStorage.removeItem("currentUser");
      localStorage.removeItem("token");
      navigate("/");
      setMenuOpen(false);
      setOpen(false);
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
                          <ShoppingBagIcon fontSize="small" />
                          <span>My Gigs</span>
                        </Link>
                        <Link to="/add" className="link">
                          <AddCircleOutlineIcon fontSize="small" />
                          <span>Add New Gig</span>
                        </Link>
                      </>
                    )}
                    <Link
                      to={`/profile/${currentUser._id}?tab=orders`}
                      className="link"
                    >
                      <ListAltIcon fontSize="small" />
                      <span>Orders</span>
                    </Link>
                    <Link to="/messages" className="link">
                      <EmailIcon fontSize="small" />
                      <span>Messages</span>
                    </Link>
                    <Link to={`/profile/${currentUser._id}`} className="link">
                      <PersonIcon fontSize="small" />
                      <span>Profile</span>
                    </Link>
                    <div className="options-divider" />
                    <Link to="/" className="link logout-link" onClick={handleLogout}>
                      <ExitToAppIcon fontSize="small" />
                      <span>Log Out</span>
                    </Link>
                  </div>
                )}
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
                  to={`/profile/${currentUser._id}?tab=orders`}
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
