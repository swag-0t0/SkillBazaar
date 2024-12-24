import React, { useEffect, useRef, useState } from "react";
import "./Gigs.scss";

import GigCard from "../../components/gigCard/GigCard.jsx";
import newRequst from "../utils/newRequst.js";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";

const Gigs = () => {
  const { search } = useLocation();
  const [sort, setSort] = useState("sales");
  const [open, setOpen] = useState(false);
  const minRef = useRef();
  const maxRef = useRef();

  const { isPending, error, data, refetch } = useQuery({
    queryKey: ["gigs"],
    queryFn: () =>
      newRequst
        .get(
          `/gigs${search}&min=${minRef.current.value}&max=${maxRef.current.value}&sort=${sort}`
        )
        .then((res) => {
          return res.data;
        }),
  });

  console.log(data);

  const reSort = (type) => {
    setSort(type);
    setOpen(false);
  };
  useEffect(() => {
    refetch();
  }, [sort]);

  const apply = () => {
    console.log("Apply Clicked!");
    refetch();
  };


  
  return (
    <div className="gigs">
      <div className="container">
        <span className="breadcrumbs">
          SkillBazzaar &gt; Graphics & Design &gt;{" "}
        </span>
        <h1>AI Artist</h1>
        <p> Explore the boundaries of art and technology</p>
        <div className="menu">
          <div className="left">
            <span>budget</span>
            <input type="text" placeholder="min" ref={minRef} />
            <input type="text" placeholder="max" ref={maxRef} />
            <button onClick={apply}>Apply</button>
          </div>
          <div className="right">
            <span className="sortBy">Sort By:</span>
            <span className="sortType" onClick={() => setOpen(!open)}>
              {sort === "best_selling"
                ? "Best Selling"
                : sort === "newest"
                ? "Newest"
                : "Popular"}
            </span>
            {!open &&
              (sort != "newest" ||
                sort != "best_selling" ||
                sort != "Popular") && (
                <img
                  src="./img/down.png"
                  alt=""
                  onClick={() => setOpen(!open)}
                />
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
          {isPending
            ? "Loading.."
            : error
            ? "Something Went Wrong"
            : data.map((gig) => <GigCard key={gig._id} item={gig}></GigCard>)}
        </div>
      </div>
    </div>
  );
};

export default Gigs;
