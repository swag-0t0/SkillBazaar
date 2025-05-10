import React from "react";
import "./Footer.scss";
import { footerConfig, getCopyrightText } from "../../data";

const Footer = () => {
  return (
    <div className="footer">
      <div className="container">


        <div className="top">
          {footerConfig.footerCategories.map((category, index) => (
            <div key={index} className="item">
              <h3 className="category-title">{category.title}</h3>
              {category.links.map((link, linkIndex) => (
                <a key={linkIndex} href={link.url} className="footer-link">
                  {link.name}
                </a>
              ))}
            </div>
          ))}
        </div>

        <hr />

        <div className="bottom">
          <div className="left">
            <h2>{footerConfig.companyName}</h2>
          </div>

          <div className="right">
            <div className="social">
              {footerConfig.socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link"
                  aria-label={social.ariaLabel}
                >
                  <img src={social.icon} alt={social.name} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-bottom-text">
          <span className="copyright">{getCopyrightText()}</span>
        </div>
      </div>
    </div>
  );
};

export default Footer;
