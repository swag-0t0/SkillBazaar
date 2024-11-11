import React from "react";
import "./Home.scss";
import Featured from "../../components/featured/Featured";
import Slide from "../../components/Slide/Slide";
import CatagoryCard from "../../components/CatagoryCard/CatagoryCard.jsx";
import ProjectCard from "../../components/ProjectCard/ProjectCard.jsx";
import { cards } from "../../data";
import { projects } from "../../data";

const Home = () => {
  return (
    <>
      <div className="home">
        <Featured></Featured>

        <Slide slidesToShow={5} arrowsScroll={5}>
          {cards.map((card) => (
            <CatagoryCard item={card} key={card.id} />
          ))}
        </Slide>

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
        <Slide slidesToShow={4} arrowsScroll={5}>
          {projects.map((card) => (
            <ProjectCard item={card} key={card.id} />
          ))}
        </Slide>
      </div>
    </>
  );
};

export default Home;
