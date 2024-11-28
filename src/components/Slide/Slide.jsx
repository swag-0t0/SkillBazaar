import React from "react";
import "./Slide.scss";
import Slider from "infinite-react-carousel";

const Slide = ({ children, slidesToShow, arrowsScroll }) => {
  return (
    <>
      <div className="slide">
        <div className="container">
          <Slider
            slidesToShow={slidesToShow}
            arrowsScroll={arrowsScroll}
            autoplay={true}
            autoplaySpeed={3000}
          >
            {children}
            {/* {cards.map(card =>(
                    <CatagoryCard item={card} key={card.id}/>

                ))} */}
          </Slider>
        </div>
      </div>
    </>
  );
};

export default Slide;
