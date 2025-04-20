import React, { useEffect, useRef, useState } from "react";
import { Warning, ContentCopy } from "@mui/icons-material";
import "./Gig.scss";
import { Slider } from "infinite-react-carousel";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../utils/newRequst.js";
import Reviews from "../../components/reviews/Reviews.jsx";
import SimilarGigs from "../../components/similargigs/SimilarGigs.jsx";

const Gig = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const buttonRef = useRef(null);
  const [isButtonFixed, setIsButtonFixed] = useState(false);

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
    queryKey: ["user", data?.userId],
    queryFn: () =>
      newRequst.get(`/users/${data.userId}`).then((res) => res.data),
    enabled: !!data?.userId, // Prevent the query from running if `userId` is not available
  });

  //Just for the floating contact me button
  const debounce = (func, wait) => {
    let timeout;
    return (...args) => {
      const context = this;
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(context, args), wait);
    };
  };

  const handleScroll = debounce(() => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setIsButtonFixed(rect.bottom < 0 || rect.top > window.innerHeight);
    }
  }, 100); // Adjust the debounce delay as needed

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  //naviagate to expected user conversation page
  const handleContinue = () => {
    if (!currentUser) {
      // Show alert and navigate to login
      alert("Please log in first to continue with the purchase.");
      navigate("/login", { state: { from: `/gig/${id}` } }); // Store the current page URL
      return;
    }
    navigate(`/pay/${id}`);
  };

  const handleContact = async () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }

    // Check if current user is the seller
    if (currentUser._id === data.userId) {
      alert("You cannot contact yourself!");
      return;
    }

    const sellerId = data.userId;
    const buyerId = currentUser._id;
    const id = sellerId + buyerId;

    try {
      const res = await newRequst.get(`/conversations/single/${id}`);
      if (res.data && res.data.id) {
        navigate(`/message/${res.data.id}`, {
          state: {
            otherUserName: dataUser.username,
            otherUserId: data.userId,
          },
        });
      } else {
        console.error("Conversation ID is missing in the response.");
      }
    } catch (error) {
      if (error.response && error.response.status === 404) {
        try {
          const res = await newRequst.post(`/conversations/`, {
            to: sellerId,
          });
          if (res.data && res.data.id) {
            navigate(`/message/${res.data.id}`, {
              state: {
                otherUserName: dataUser.username,
                otherUserId: data.userId,
              },
            });
          } else {
            console.error("New conversation ID is missing in the response.");
          }
        } catch (postError) {
          console.error("Error creating conversation:", postError);
        }
      } else {
        console.error("Error fetching conversation:", error);
      }
    }
  };

  const handleShare = () => {
    const gigUrl = window.location.href;
    navigator.clipboard.writeText(gigUrl).then(() => {
      alert("Link copied to clipboard!");
    });
  };

  const handleProfileClick = (e, userId) => {
    e.preventDefault();
    
    if (!currentUser) {
      alert("Please log in first to view seller profile.");
      navigate("/login", { 
        state: { from: `/profile/${userId}` }
      });
      return;
    }
    
    navigate(`/profile/${userId}`);
  };

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const isUserSeller = currentUser?._id === data?.userId;

  return (
    <div className="gig">
      {isLoading ? (
        "Loading.."
      ) : error ? (
        "Something Went Wrong"
      ) : data ? (
        <div className="container">
          <div className="left">
            <span className="breadcrumbs">
              <Link to="/" className="link">
                SkillBazaar
              </Link>
              <Link
                to={`/gigs?cat=${encodeURIComponent(data.catagory)}`}
                className="link"
              >
                {data.catagory}
              </Link>
              &gt; {data.title}
            </span>
            <h1>{data.title}</h1>

            {isLoadingUser ? (
              "Loading.."
            ) : errorUser ? (
              "Something Went Wrong"
            ) : (
              <div className="user">
                <img
                  className="pp"
                  src={dataUser?.img || "../img/person.jpg"}
                  alt=""
                />
                <a
                  href={`/profile/${dataUser?._id}`}
                  onClick={(e) => handleProfileClick(e, dataUser?._id)}
                  className="username-link"
                >
                  <span>{dataUser?.username}</span>
                </a>
                {!isNaN(data?.totalStars / data?.starNumber) && (
                  <div className="stars">
                    {Array(Math.round(data.totalStars / data.starNumber))
                      .fill()
                      .map((item, i) => (
                        <span key={i}>&#9733;</span>
                      ))}
                    {/* <span>{Math.round(data.totalStars / data.starNumber)}</span> */}
                  </div>
                )}
              </div>
            )}

            {data?.images && //Eivabe age check na korle Ui age render hoy  data fetch er
            Array.isArray(data?.images) && //tokhon Cannot Read Properties of undefined (Reading map) dekhay
            data?.images.length > 0 ? (
              <Slider
                className="slider"
                slidesToShow={1}
                arrowScroll={1}
                touchThreshold={10}
                swipe={true}
                touchMove={true}
              >
                {data.images.map((img, index) => (
                  <img key={index} src={img} alt={`Image ${index + 1}`} />
                ))}
              </Slider>
            ) : (
              <p>No images available</p>
            )}

            {data?.audio && (
              <div className="Audio">
                <h3>Audio Preview</h3>
                <audio controls>
                  <source src={data.audio} type="audio/mpeg" />
                  <source src={data.audio} type="audio/wav" />
                  Your browser does not support the audio element.
                </audio>
              </div>
            )}

            <h2>About the Gig</h2>
            <p style={{ whiteSpace: "pre-wrap" }}>{data?.desc}</p>

            <div className="share-section">
              <h3>Share this Gig</h3>
              <button className="share-button" onClick={handleShare}>
                <ContentCopy sx={{ fontSize: 18 }} />
                <span>Copy Link</span>
              </button>
            </div>

            {isLoadingUser ? (
              "Loading.."
            ) : errorUser ? (
              "Something Went Wrong"
            ) : (
              <div className="seller">
                <h2>About the Seller</h2>

                <div className="user">
                  <img
                    className="pp"
                    src={dataUser?.img || "../img/person.jpg"}
                    alt=""
                  />
                  <div className="info">
                    <span>{dataUser?.username}</span>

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
                    {/* Only show Contact Me button if user is not the seller */}
                    {currentUser?._id !== data?.userId && (
                      <button
                        ref={buttonRef}
                        className={
                          isButtonFixed || window.innerWidth <= 770
                            ? "fixed"
                            : ""
                        }
                        onClick={handleContact}
                      >
                        Contact Me
                      </button>
                    )}
                  </div>
                  <div className="box">
                    <div className="items">
                      <div className="item">
                        <span className="title">From</span>
                        <span className="desc">{dataUser?.country}</span>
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
                    <p>{dataUser?.desc}</p>
                  </div>
                </div>
              </div>
            )}

            <Reviews gigId={id}></Reviews>
            {/*Eita pass korchilam na jonno jhamela hocchilo vaii*/}

            {/* Add Similar Gigs section */}
            {data?.catagory && (
              <SimilarGigs category={data.catagory} currentGigId={id} />
            )}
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
                <img src="../../../img/clock.png" alt="" />
                <span>{data.deliveryTime} Days Delivery</span>
              </div>
              <div className="item">
                <img src="../../../img/recycle.png" alt="" />
                <span>{data.revisionNumber} Revisions</span>
              </div>
            </div>

            {data?.features && //Eivabe age check na korle Ui age render hoy  data fetch er
            Array.isArray(data.features) && //tokhon Cannot Read Properties of undefined (Reading map) dekhay
            data.features.length > 0 ? (
              <div className="features">
                {data.features.map((feature, index) => (
                  <div className="item" key={index}>
                    <img src="../../../img/greencheck.png" alt="" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p>No features available</p>
            )}

            {isUserSeller ? (
              <div className="seller-notice">
                <Warning sx={{ color: "#d32f2f" }} />
                <span>You cannot purchase your own gig</span>
              </div>
            ) : (
              <button onClick={handleContinue}>Continue</button>
            )}
          </div>
        </div>
      ) : (
        "Data Loading.."
      )}
    </div>
  );
};

export default Gig;
