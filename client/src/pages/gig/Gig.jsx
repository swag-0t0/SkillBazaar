import React from "react";
import "./Gig.scss";
import { Slider } from "infinite-react-carousel";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../utils/newRequst.js";

const Gig = () => {
  const { id } = useParams();

  console.log({ id });

  const { isLoading, error, data } = useQuery({
    queryKey: ["gigs"],
    queryFn: () =>
      newRequst.get(`/gigs/single/${id}`).then((res) => {
        return res.data;
      }),
  });

  const {
    isLoading: isLoadingUser,
    error: errorUser,
    data: dataUser,
  } = useQuery({
    queryKey: ["user"],
    queryFn: () =>
      newRequst.get(`/users/${data.userId}`).then((res) => {
        return res.data;
      }),
  });

  return (
    <div className="gig">
      {isLoading ? (
        "Loading.."
      ) : error ? (
        "Something Went Wrong"
      ) : (
        <div className="container">
          <div className="left">
            <span className="breadCrumbs">
              Skillbazaar &#8250; Graphics & Design
            </span>
            <h1>{data?.title} </h1>

            {isLoadingUser ? (
              "Loading.."
            ) : errorUser ? (
              "Something Went Wring"
            ) : (
              <div className="user">
                <img className="pp" src={dataUser.img || "../img/person.jpg"} alt="" />
                <span>{dataUser.username}</span>
                {!isNaN(data.totalStars / data.starNumber) && (
                  <div className="stars">
                    {Array(Math.round(data.totalStars / data.starNumber))
                      .fill()
                      .map((item, i) => (
                        <span key={i}>&#9733;</span>
                      ))}
                    <span>{Math.round(data.totalStars / data.starNumber)}</span>
                  </div>
                )}
              </div>
            )}

            <Slider className="slider" slidesToShow={1} arrowScroll={1}>
              {data?.images.map((img) => (
                <img key={img} src={img} alt="" />
              ))}
            </Slider>

            <h2>About the Gig</h2>
            <p>{data?.desc}</p>

            {isLoadingUser ? (
              "Loading.."
            ) : errorUser ? (
              "Something Went Wrong"
            ) : (
              <div className="seller">
                <h2>About the Seller</h2>

                <div className="user">
                  <img className="pp" src={dataUser.img || "../img/person.jpg"} alt="" />
                  <div className="info">
                    <span>{dataUser.username}</span>
                    {!isNaN(data.totalStars / data.starNumber) && (
                      <div className="stars">
                        {Array(Math.round(data.totalStars / data.starNumber))
                          .fill()
                          .map((item, i) => (
                            <span key={i}>&#9733;</span>
                          ))}
                        <span>
                          {Math.round(data.totalStars / data.starNumber)}
                        </span>
                      </div>
                    )}
                    <button>Contact Me</button>
                  </div>
                  <div className="box">
                    <div className="items">
                      <div className="item">
                        <span className="title">From</span>
                        <span className="desc">{dataUser.country}</span>
                      </div>
                      <div className="item">
                        <span className="title">Response time</span>
                        <span className="desc">4 hours</span>
                      </div>
                      <div className="item">
                        <span className="title">language</span>
                        <span className="desc">Bangla/English</span>
                      </div>
                      <div className="item">
                        <span className="title">Last Work</span>
                        <span className="desc">1 Day</span>
                      </div>
                    </div>
                    <hr />
                    <p>
                    {dataUser.desc}
                    </p>
                  </div>
                </div>
              </div>
            )}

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
          <div className="right">
            <div className="price">
              <h3>{data.shortTitle}</h3>
              <h2>&#x09F3;{data.price}</h2>
            </div>
            <p>
              I will create a unique high quality AI generated image based on a
              description that you give me
            </p>
            <div className="details">
              <div className="item">
                <img src="/img/clock.png" alt="" />
                <span>{data.deliveryDate} Days Delivery</span>
              </div>
              <div className="item">
                <img src="/img/recycle.png" alt="" />
                <span>{data.revisionNumber} Revisions</span>
              </div>
            </div>
            <div className="features">
              {data.features.map((feature) => (
                <div className="item" key={feature}>
                  <img src="/img/greencheck.png" alt="" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
            <button>Continue</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Gig;
