import React, { useState, useEffect } from "react";
import "./Home.scss";
import Featured from "../../components/featured/Featured.jsx";
import PoweredBy from "../../components/poweredBy/PoweredBy.jsx";
import Slide from "../../components/Slide/Slide";
import CatagoryCard from "../../components/CatagoryCard/CatagoryCard.jsx";
import ProjectCard from "../../components/ProjectCard/ProjectCard.jsx";
import { cards } from "../../data";
import { projects } from "../../data";

const Home = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      <div className="home">
        <Featured></Featured>
        <PoweredBy></PoweredBy>

        <div className="cards-container">
          {cards.map((card) => (
            <CatagoryCard item={card} key={card.id} />
          ))}
        </div>

        {/* Slider 
        {isMobile ? (
          <div className="cards-container">
            {cards.map((card) => (
              <CatagoryCard item={card} key={card.id} />
            ))}
          </div>
        ) : (
          <Slide slidesToShow={5} arrowsScroll={5}>
            {cards.map((card) => (
              <CatagoryCard item={card} key={card.id} />
            ))}
          </Slide>
        )}*/}

        <div className="features">
          <div className="container">
            <div className="item">
              <h2>A whole world of freelance at your fingertips</h2>
              <div className="title">
                <i class="fa fa-check" aria-hidden="false"></i>The best for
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
          slidesToShow={isMobile ? 2 : 4} // Adjusting slidesToShow based on screen size
          arrowsScroll={isMobile ? 1 : 3}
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
