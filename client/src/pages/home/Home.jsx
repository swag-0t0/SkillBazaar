import React, { useState, useEffect } from "react";
import "./Home.scss";
import Featured from "../../components/featured/Featured.jsx";
import PoweredBy from "../../components/poweredBy/PoweredBy.jsx";
import Slide from "../../components/Slide/Slide";
import CatagoryCard from "../../components/CatagoryCard/CatagoryCard.jsx";
import ProjectCard from "../../components/ProjectCard/ProjectCard.jsx";
import { cards } from "../../data";
import { projects } from "../../data";
import { Link } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

const Home = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const cardsPerPage = 6; // Show 6 cards per page

  const indexOfLastCard = currentPage * cardsPerPage;
  const indexOfFirstCard = indexOfLastCard - cardsPerPage;
  const currentCards = cards.slice(indexOfFirstCard, indexOfLastCard);
  const totalPages = Math.ceil(cards.length / cardsPerPage);

  useEffect(() => {
    const handleResize = () => {
      // Update for smaller breakpoint
      setIsMobile(window.innerWidth <= 480);
    };
    window.addEventListener("resize", handleResize);
    handleResize(); // Check on initial load
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      <div className="home">
        <Featured></Featured>
        <PoweredBy></PoweredBy>

        <div className="category-section">
          <div className="cards-container">
            {currentCards.map((card) => (
              <CatagoryCard item={card} key={card.id} />
            ))}
          </div>

          <div className="navigation-container">
            <div className="pagination">
              <button 
                onClick={() => setCurrentPage(prev => prev - 1)}
                disabled={currentPage === 1}
                className="arrow-btn"
              >
                <ArrowBackIcon />
              </button>

              <div className="page-dots">
                {[...Array(totalPages)].map((_, idx) => (
                  <span
                    key={idx}
                    className={`dot ${currentPage === idx + 1 ? 'active' : ''}`}
                    onClick={() => setCurrentPage(idx + 1)}
                  />
                ))}
              </div>

              <button 
                onClick={() => setCurrentPage(prev => prev + 1)}
                disabled={currentPage === totalPages}
                className="arrow-btn"
              >
                <ArrowForwardIcon />
              </button>
            </div>
            <Link to="/gigs" className="see-all-btn">
              See All Gigs
            </Link>
          </div>
        </div>

        <div className="features">
          <div className="container">
            <div className="item">
              <h2>A whole world of freelance at your fingertips</h2>
              <div className="title">
                <i className="fa fa-check" aria-hidden="false"></i>The best for
                every budget
              </div>
              <p>
                find high-quality servies a every price point.No hourly rates,
                just project-baseed pricing
              </p>
              <div className="title">
                <i className="fa fa-check" aria-hidden="false"></i> Local
                Bangladeshi talent
              </div>
              <p>
                Hire skilled freelancers from Bangladesh who understand the
                local market and cultural context.
              </p>

              <div className="title">
                <i className="fa fa-check" aria-hidden="false"></i> Trusted by
                many
              </div>
              <p>
                SkillBazaar is trusted by numerous clients looking for
                specialized services in the Bangladesh market.
              </p>

              <div className="title">
                <i className="fa fa-check" aria-hidden="false"></i> Secure and
                convenient
              </div>
              <p>
                All transactions are securely processed, with smooth and
                transparent interactions between clients and freelancers.
              </p>
            </div>

            <div className="item">
              <video src="./img/video.mp4" controls></video>
            </div>
          </div>
        </div>

        {/* Areta slider antechi */}
        {/* Projects Slider */}
        <Slide
          slidesToShow={isMobile ? 1 : 4}
          arrowsScroll={1}
          autoplay={true}
          autoplaySpeed={3000}
        >
          {projects.map((card) => (
            <ProjectCard item={card} key={card.id} />
          ))}
        </Slide>
      </div>
    </>
  );
};

export default Home;
