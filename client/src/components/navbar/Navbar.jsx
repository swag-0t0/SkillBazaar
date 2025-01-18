import React, { useState, useEffect } from "react";
import "./Navbar.scss";
import { Link, useLocation, useNavigate } from "react-router-dom";
import newRequst from "../../pages/utils/newRequst";

const Navbar = () => {
  const [active, setActive] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const { pathname } = useLocation();

  useEffect(() => {
    const isActive = () => {
      setActive(window.scrollY > 0);
    };

    window.addEventListener("scroll", isActive);
    return () => {
      window.removeEventListener("scroll", isActive);
    };
  }, []);

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const navigate = useNavigate();

  const handleLogout = async () => {
    console.log("logout pressed")
    try {
      const res = await newRequst.post("/auth/logout");
      console.log("Logout response:", res);
      localStorage.removeItem("currentUser");
      navigate("/");
    } catch (err) {
      console.log(err);
    }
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
            <span>Business</span>
            <span>Explore</span>
            <span>English</span>

            {!currentUser?.isSeller && <span>Become a Seller</span>}

            {currentUser ? (
              <div className="user" onClick={() => setOpen(!open)}>
                <img src={currentUser.img || "/img/person.jpg"} alt="User" />
                <span>{currentUser?.username}</span>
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
            &#x2630;
          </div>
        </div>

        {(active || pathname !== "/") && (
          <>
            <hr />
            <div className="menu">
              <Link className="link" to="/">
                Graphics & Design
              </Link>
              <Link className="link" to="/">
                Video & Animation
              </Link>
              <Link className="link" to="/">
                Writing & Translation
              </Link>
              <Link className="link" to="/">
                AI Services
              </Link>
              <Link className="link" to="/">
                Digital Marketing
              </Link>
              <Link className="link" to="/">
                Music & Audio
              </Link>
              <Link className="link" to="/">
                Programming & Tech
              </Link>
              <Link className="link" to="/">
                Business
              </Link>
              <Link className="link">Lifestyle</Link>
            </div>
            <hr />
          </>
        )}
      </div>

      {menuOpen && (
        <div className={`sidebar ${menuOpen ? "open" : ""}`}>
          {currentUser && (
            <div className="user" onClick={() => setOpen(!open)}>
              <img src={currentUser.img || "/img/person.jpg"} alt="User" />
              <span className="username">{currentUser?.username}</span>
              <span>&#9662;</span>
              <div className={`options ${open ? "open" : ""}`}>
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
                <Link to="/" className="link" onClick={handleLogout}>
                  Log Out
                </Link>
              </div>
            </div>
          )}
          <hr />
          <div className="menus">
            {!currentUser?.isSeller && <span>Become a Seller</span>}
            {!currentUser && <button>Join</button>}
            {!currentUser && <span>Sign In</span>}
            <span>Business</span>
            <span>Explore</span>
            <span>English</span>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
