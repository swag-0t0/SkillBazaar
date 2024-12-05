import React from "react";
import "./Gig.scss";
import { Slider } from "infinite-react-carousel";

const Gig = () => {
  return (
    <div className="gig">
      <div className="container">
        <div className="left">
          <span className="breadCrumbs">
            Skillbazaar &#8250; Graphics & Design
          </span>
          <h1>I will create ai generated art </h1>

          <div className="user">
            <img src="" alt="" />
            <span>Swagoto</span>
            <div className="stars">
              <span>&#9733;</span>
              <span>&#9733;</span>
              <span>&#9733;</span>
              <span>&#9733;</span>
              <span>&#9733;</span>
              <span>5</span>
            </div>
          </div>

          <Slider className="slider" slidesToShow={1} arrowScroll={1}>
            <img src="https://images.pexels.com/photos/1074535/pexels-photo-1074535.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="" />
            <img src="https://images.pexels.com/photos/1462935/pexels-photo-1462935.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="" />
            <img src="https://images.pexels.com/photos/1054777/pexels-photo-1054777.jpeg?auto=compress&cs=tinysrgb&w=1600" alt="" />
          </Slider>
          
          <h2>About the Gig</h2>
          <p>
            Lorem ipsum dolor sit, amet consectetur adipisicing elit. Iusto
            consequatur error, molestiae illo praesentium vitae dignissimos
            atque, provident in earum accusantium similique, dolor repudiandae
            blanditiis pariatur doloremque. Iste, dolore expedita! Lorem ipsum
            dolor sit, amet consectetur adipisicing elit. Iusto consequatur
            error, molestiae illo praesentium vitae dignissimos atque, provident
            in earum accusantium similique, dolor repudiandae blanditiis
            pariatur doloremque. Iste, dolore expedita!
          </p>
          <div className="seller">
            <h2>About the Seller</h2>

            <div className="user">
              <img src="../img/person.jpg" alt="" />
              <div className="info">
                <span>Swagoto</span>
                <div className="stars">
                  <span>&#9733;</span>
                  <span>&#9733;</span>
                  <span>&#9733;</span>
                  <span>&#9733;</span>
                  <span>&#9733;</span>
                  <span>5</span>
                </div>
                <button>Contact Me</button>
              </div>
              <div className="box">
                <div className="items">
                  <div className="item">
                    <span className="title">From</span>
                    <span className="desc">Bangladesh</span>
                  </div>
                  <div className="item">
                    <span className="title">Response time</span>
                    <span className="desc">4 hours</span>
                  </div>
                  <div className="item">
                    <span className="title">language</span>
                    <span className="desc">Bangla/Englih</span>
                  </div>
                  <div className="item">
                    <span className="title">Last Work</span>
                    <span className="desc">1 Day</span>
                  </div>
                </div>
                <hr />
                <p>
                  Lorem ipsum dolor sit amet consectetur adipisicing elit. Quod,
                  facere quis sequi ad minima perferendis magni sint at dicta,
                  veniam eum iste necessitatibus sit qui beatae mollitia
                  corrupti voluptate delectus. Lorem ipsum dolor sit amet
                  consectetur adipisicing elit. Quod, facere quis sequi ad
                  minima perferendis magni sint at dicta, veniam eum iste
                  necessitatibus sit qui beatae mollitia corrupti voluptate
                  delectus.
                </p>
              </div>
            </div>
          </div>
          <div className="reviews">
            <h2>REviews</h2>

            <div className="item">
              <div className="user">
                <img src="../img/person.jpg" alt="" />
                <div className="info">
                  <span>Swagoto</span>
                  <div className="country">
                    <span>Bangladesh</span>
                    <img src="../img/flag.png" alt="" />
                  </div>
                </div>
              </div>
              <div className="stars">
                <span>&#9733;</span>
                <span>&#9733;</span>
                <span>&#9733;</span>
                <span>&#9733;</span>
                <span>&#9733;</span>
                <span>5</span>
              </div>
              <p>
                Lorem ipsum dolor sit amet consectetur adipisicing elit. Unde,
                nobis? Libero perferendis maiores, adipisci impedit numquam
                sint, qui voluptates optio quos explicabo deserunt quis ex
                laborum esse quasi harum sapiente? Lorem ipsum dolor sit amet
                consectetur adipisicing elit. Unde, nobis? Libero perferendis
                maiores, adipisci impedit numquam sint, qui voluptates optio
                quos explicabo deserunt quis ex laborum esse quasi harum
                sapiente?
              </p>
              <div className="helpful">
                <span>Helpful?</span>
                <span>&#128077;</span>
                <span>yes</span>
                <span>&#128078;</span>
                <span>No</span>
              </div>
            </div>
            <hr />
            <div className="item">
              <div className="user">
                <img src="" alt="" />
                <div className="info">
                  <span>Swagoto</span>
                  <div className="country">
                    <img src="" alt="" />
                    <span>Bangladesh</span>
                  </div>
                </div>
              </div>
              <div className="stars">
                <span>&#9733;</span>
                <span>&#9733;</span>
                <span>&#9733;</span>
                <span>&#9733;</span>
                <span>&#9733;</span>
                <span>5</span>
              </div>
              <p>
                Lorem ipsum dolor sit amet consectetur adipisicing elit. Unde,
                nobis? Libero perferendis maiores, adipisci impedit numquam
                sint, qui voluptates optio quos explicabo deserunt quis ex
                laborum esse quasi harum sapiente? Lorem ipsum dolor sit amet
                consectetur adipisicing elit. Unde, nobis? Libero perferendis
                maiores, adipisci impedit numquam sint, qui voluptates optio
                quos explicabo deserunt quis ex laborum esse quasi harum
                sapiente?
              </p>
              <div className="helpful">
                <span>Helpful?</span>
                <span>&#128077;</span>
                <span>yes</span>
                <span>&#128078;</span>
                <span>No</span>
              </div>
            </div>
            <hr />
            <div className="item">
              <div className="user">
                <img src="" alt="" />
                <div className="info">
                  <span>Swagoto</span>
                  <div className="country">
                    <img src="" alt="" />
                    <span>Bangladesh</span>
                  </div>
                </div>
              </div>
              <div className="stars">
                <span>&#9733;</span>
                <span>&#9733;</span>
                <span>&#9733;</span>
                <span>&#9733;</span>
                <span>&#9733;</span>
                <span>5</span>
              </div>
              <p>
                Lorem ipsum dolor sit amet consectetur adipisicing elit. Unde,
                nobis? Libero perferendis maiores, adipisci impedit numquam
                sint, qui voluptates optio quos explicabo deserunt quis ex
                laborum esse quasi harum sapiente? Lorem ipsum dolor sit amet
                consectetur adipisicing elit. Unde, nobis? Libero perferendis
                maiores, adipisci impedit numquam sint, qui voluptates optio
                quos explicabo deserunt quis ex laborum esse quasi harum
                sapiente?
              </p>
              <div className="helpful">
                <span>Helpful?</span>
                <span>&#128077;</span>
                <span>yes</span>
                <span>&#128078;</span>
                <span>No</span>
              </div>
            </div>

          </div>
        </div>
        <div className="right"></div>
      </div>
    </div>
  );
};

export default Gig;
