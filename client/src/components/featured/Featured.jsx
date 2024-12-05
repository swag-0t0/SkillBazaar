import React from "react";
import "./Featured.scss";

const Featured = () => {
  return (
    <>
      <div className="featured">
        <div className="container">
            <div className="left">
                <h1>Find the perfect free-<span >ল্যান্স</span> services for your business</h1>
                <div className="search">
                    <div className="searchInput">
                        <i class="fas fa-search"></i>
                        <input type="text" placeholder="Try building mobile app" />
                    </div>
                    <button>Search</button>
                </div>
                <div className="popular">
                    <span>popular:</span>
                    <button>Web Design</button>
                    <button>Wordpress</button>
                    <button>Logo Design</button>
                    <button>Ai Services</button>
                </div>
            </div>
            <div className="right">
                <img src="./img/header1.png" alt="" />
            </div>
        </div>
      </div>
    </>
  );
};

export default Featured;
