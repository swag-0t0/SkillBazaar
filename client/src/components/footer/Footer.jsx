import React from "react";
import "./Footer.scss";

const Footer = () => {
  return (
    <div className="footer">
      <div className="container">
        <div className="footer-heading">
          <h2>Catagories</h2>
        </div>

        <div className="top">
          <div className="item">
            <span>Graphics & Design</span>
            <span>Digital Marketing</span>
            <span>Writing & Translation</span>
            <span>Video & Animation</span>
            <span>Music & Audio</span>
            <span>Programming & Tech</span>
          </div>

          <div className="item">
            <span>Music & Audio</span>
            <span>Programming & Tech</span>
            <span>Data</span>
            <span>Business</span>
            <span>Lifestyle</span>
            <span>Photography</span>
          </div>
          <div className="item">
            <span>Music & Audio</span>
            <span>Programming & Tech</span>
            <span>Data</span>
            <span>Business</span>
            <span>Lifestyle</span>
            <span>Photography</span>
          </div>
          <div className="item">
            <span>Graphics & Design</span>
            <span>Business</span>
            <span>Lifestyle</span>
            <span>Photography</span>
          </div>
        </div>
        <hr />

        <div className="bottom">
          <div className="left">
            <h2>SkillBazaar</h2>
          </div>

          <div className="right">
            <div className="social">
              <img src="../../../img/facebook.png" alt="" />
              <img src="../../../img/instagram.png" alt="" />
              <img src="../../../img/twitter.png" alt="" />
              <img src="../../../img/linkedin.png" alt="" />
              <img src="../../../img/pinterest.png" alt="" />
            </div>

            {/* <div className="social2">
              <div className="link">
                <img src="img/worldwide.png" alt="" />
                <span>English</span>
              </div>
              <div className="link">
                <img src="./img/taka.png" alt="" />
                <span>Taka</span>
              </div>
              <div className="link">
                <img src="./img/accessibility.png" alt="" />
                <span>Accessibility</span>
              </div>
            </div> */}

          </div>
        </div>

        <span className="footer-bottom-text">SkillBazaar Ltd.</span>

      </div>
    </div>
  );
};
export default Footer;
