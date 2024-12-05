import React, { useState } from "react";
import "./Gigs.scss";
import { gigs } from "../../data";
import GigCard from "../../components/gigCard/GigCard.jsx";

const Gigs = () => {
  const [sort, setSort] = useState("sales");
  const [open, setOpen] = useState(false);

  const reSort = (type) => {
    setSort(type);
    setOpen(false);
  };

  return (
    <div className="gigs">
      <div className="container">
        <span className="breadcrumbs">
          SkillBazzaar &gt; Graphics & Design &gt;{" "}
        </span>
        <h1>AI Artistt</h1>
        <p> Explore the boundaries of art and technology</p>
        <div className="menu">
          <div className="left">
            <span>budget</span>
            <input type="text" placeholder="min" />
            <input type="text" placeholder="max" />
            <button>Apply</button>
          </div>
          <div className="right">
            <span className="sortBy">Sort By:</span>
            <span className="sortType" onClick={() => setOpen(!open)}>
            {sort === "best_selling" ? "Best Selling" : sort === "newest" ? "Newest" : "Popular"}
            </span>
            {!open && (sort != "newest" ||
              sort != "best_selling" ||
              sort != "Popular") && (
              <img src="./img/down.png" alt="" onClick={() => setOpen(!open)} />
            )}

            {open && (
              <div className="rightMenu">
                <span onClick={() => reSort("newest")}>newest</span>
                <span onClick={() => reSort("best_selling")}>Best Selling</span>
                <span onClick={() => reSort("Popular")}>Popular</span>
              </div>
            )}
          </div>
        </div>

        <div className="cards">
          {gigs.map((gig) => (
            <GigCard key={gig.id} item={gig}></GigCard>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Gigs;
