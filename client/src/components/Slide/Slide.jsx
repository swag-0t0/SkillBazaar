import React from "react";
import PropTypes from "prop-types";
import "./Slide.scss";
import Slider from "infinite-react-carousel";

// Use default parameters instead of defaultProps
const Slide = ({ 
  children, 
  slidesToShow = 4, 
  arrowsScroll = 1, 
  autoplay = true, 
  autoplaySpeed = 3000 
}) => {
  return (
    <div className="slide">
      <div className="container">
        <Slider
          slidesToShow={slidesToShow}
          arrowsScroll={arrowsScroll}
          autoplay={autoplay}
          autoplaySpeed={autoplaySpeed}
          dots={false}
          adaptiveHeight={true}
          centerMode={slidesToShow === 1}
        >
          {children}
        </Slider>
      </div>
    </div>
  );
};

// Keep PropTypes for type checking
Slide.propTypes = {
  children: PropTypes.node.isRequired,
  slidesToShow: PropTypes.number,
  arrowsScroll: PropTypes.number,
  autoplay: PropTypes.bool,
  autoplaySpeed: PropTypes.number
};

export default Slide;
