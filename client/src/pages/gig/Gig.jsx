import React, { useEffect, useRef, useState } from "react";
import WarningIcon from "@mui/icons-material/Warning";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import "./Gig.scss";
import { Slider } from "infinite-react-carousel";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import newRequst from "../utils/newRequst.js";
import Reviews from "../../components/reviews/Reviews.jsx";
import SimilarGigs from "../../components/similargigs/SimilarGigs.jsx";
import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner.jsx";

const Gig = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const buttonRef = useRef(null);
  const [isButtonFixed, setIsButtonFixed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isFavourite, setIsFavourite] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  const { isLoading, error, data } = useQuery({
    queryKey: ["gigs", id],
    queryFn: () =>
      newRequst.get(`/gigs/single/${id}`).then((res) => res.data),
  });

  const {
    isLoading: isLoadingUser,
    error: errorUser,
    data: dataUser,
  } = useQuery({
    queryKey: ["user", data?.userId],
    queryFn: () =>
      newRequst.get(`/users/${data.userId}`).then((res) => res.data),
    enabled: !!data?.userId,
  });

  useEffect(() => {
    if (currentUser && id) {
      newRequst
        .get("/favourites")
        .then((res) => {
          setIsFavourite(res.data.some((fav) => fav.gigId?._id === id));
        })
        .catch(() => {});
    }
  }, [id, currentUser?._id]);

  const toggleFavouriteMutation = useMutation({
    mutationFn: (shouldRemove) =>
      newRequst.post(
        shouldRemove ? "/favourites/remove" : "/favourites/add",
        { gigId: id }
      ),
    onSuccess: (_, shouldRemove) => {
      setIsFavourite(!shouldRemove);
      queryClient.invalidateQueries(["favourites"]);
      queryClient.invalidateQueries(["favouriteCount", currentUser?._id]);
    },
  });

  const handleToggleFavourite = () => {
    if (!currentUser) {
      alert("Please log in to save favourites.");
      navigate("/login", { state: { from: `/gig/${id}` } });
      return;
    }
    toggleFavouriteMutation.mutate(isFavourite);
  };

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
  }, 100);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleContinue = () => {
    if (!currentUser) {
      alert("Please log in first to continue with the purchase.");
      navigate("/login", { state: { from: `/gig/${id}` } });
      return;
    }
    navigate(`/pay/${id}`);
  };

  const handleContact = async () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }

    if (currentUser._id === data.userId) {
      alert("You cannot contact yourself!");
      return;
    }

    const sellerId = data.userId;
    const buyerId = currentUser._id;
    const convId = sellerId + buyerId;

    try {
      const res = await newRequst.get(`/conversations/single/${convId}`);
      if (res.data && res.data.id) {
        navigate(`/message/${res.data.id}`, {
          state: {
            otherUserName: dataUser.username,
            otherUserId: data.userId,
          },
        });
      }
    } catch (err) {
      if (err.response && err.response.status === 404) {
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
          }
        } catch (postError) {
          console.error("Error creating conversation:", postError);
        }
      } else {
        console.error("Error fetching conversation:", err);
      }
    }
  };

  const handleShare = () => {
    const gigUrl = window.location.href;
    navigator.clipboard.writeText(gigUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleProfileClick = (e, userId) => {
    e.preventDefault();

    if (!currentUser) {
      alert("Please log in first to view seller profile.");
      navigate("/login", {
        state: { from: `/profile/${userId}` },
      });
      return;
    }

    navigate(`/profile/${userId}`);
  };

  const isUserSeller = currentUser?._id === data?.userId;
  const galleryImages =
    Array.isArray(data?.images) && data.images.length > 0
      ? data.images
      : data?.cover
      ? [data.cover]
      : [];

  const avgRating =
    data?.starNumber > 0
      ? (data.totalStars / data.starNumber).toFixed(1)
      : null;

  return (
    <div className="gig">
      {isLoading ? (
        <LoadingSpinner />
      ) : error ? (
        <div className="gig-error">Something went wrong loading this gig.</div>
      ) : data ? (
        <div className="container">
          <div className="left">
            <div className="breadcrumbs">
              <Link to="/" className="link">
                SkillBazaar
              </Link>
              <span className="sep">/</span>
              <Link
                to={`/gigs?cat=${encodeURIComponent(data.catagory)}`}
                className="link"
              >
                {data.catagory}
              </Link>
              <span className="sep">/</span>
              <span className="current">{data.title}</span>
            </div>

            <h1>{data.title}</h1>

            <div className="seller-summary-bar">
              {isLoadingUser ? (
                <div className="user-loading">Loading seller...</div>
              ) : errorUser ? (
                "Something Went Wrong"
              ) : (
                <div className="user">
                  <img
                    className="pp"
                    src={dataUser?.img || "/img/person.jpg"}
                    alt={dataUser?.username || "Seller"}
                  />
                  <a
                    href={`/profile/${dataUser?._id}`}
                    onClick={(e) => handleProfileClick(e, dataUser?._id)}
                    className="username-link"
                  >
                    <span>{dataUser?.username}</span>
                  </a>
                  {avgRating && (
                    <div className="stars">
                      <span>&#9733;</span>
                      <span className="avg-val">{avgRating}</span>
                      <span className="rating-count">({data.starNumber})</span>
                    </div>
                  )}
                </div>
              )}

              <div className="gig-quick-pills">
                <span className="meta-pill orders-highlight">
                  <strong>{data.sales || 0}</strong> gig{" "}
                  {(data.sales || 0) === 1 ? "order" : "orders"}
                </span>
                {typeof dataUser?.totalConfirmedOrders === "number" && (
                  <span className="meta-pill seller-confirmed-highlight">
                    ✓ <strong>{dataUser.totalConfirmedOrders}</strong> seller confirmed
                  </span>
                )}
                <span className="meta-pill">
                  <strong>{data.deliveryTime}d</strong> delivery
                </span>
                <span className="meta-pill">
                  <strong>{data.revisionNumber}</strong> revisions
                </span>
              </div>
            </div>

            {galleryImages.length > 0 ? (
              <div className="gallery-wrapper">
                <Slider
                  className="slider"
                  slidesToShow={1}
                  arrowScroll={1}
                  touchThreshold={10}
                  swipe={true}
                  touchMove={true}
                >
                  {galleryImages.map((img, index) => (
                    <img
                      key={index}
                      src={img}
                      alt={`Gig preview ${index + 1}`}
                      onClick={() => setLightboxImg(img)}
                      style={{ cursor: "zoom-in" }}
                    />
                  ))}
                </Slider>

                {galleryImages.length > 1 && (
                  <div className="gallery-thumbs">
                    {galleryImages.map((img, idx) => (
                      <button
                        type="button"
                        key={idx}
                        className="thumb-btn"
                        onClick={() => setLightboxImg(img)}
                        aria-label={`View image ${idx + 1}`}
                      >
                        <img src={img} alt={`Thumbnail ${idx + 1}`} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="no-images">No preview images available</div>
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

            <div className="gig-description-card">
              <h2>About the Gig</h2>
              <p className="gig-desc-text">{data?.desc}</p>
            </div>

            <div className="share-section">
              <div className="share-text">
                <h3>Save or Share this Gig</h3>
                <p>Bookmark to Favourites or copy the direct link</p>
              </div>
              <div className="share-actions">
                <button
                  type="button"
                  className={`fav-button ${isFavourite ? "active" : ""}`}
                  onClick={handleToggleFavourite}
                  disabled={toggleFavouriteMutation.isPending}
                >
                  {isFavourite ? (
                    <FavoriteIcon sx={{ fontSize: 18 }} />
                  ) : (
                    <FavoriteBorderIcon sx={{ fontSize: 18 }} />
                  )}
                  <span>{isFavourite ? "Saved" : "Save"}</span>
                </button>
                <button
                  type="button"
                  className={`share-button ${copied ? "copied" : ""}`}
                  onClick={handleShare}
                >
                  {copied ? (
                    <CheckIcon sx={{ fontSize: 18 }} />
                  ) : (
                    <ContentCopyIcon sx={{ fontSize: 18 }} />
                  )}
                  <span>{copied ? "Copied!" : "Copy Link"}</span>
                </button>
              </div>
            </div>

            {isLoadingUser ? (
              "Loading.."
            ) : errorUser ? (
              "Something Went Wrong"
            ) : (
              <div className="seller">
                <h2>About the Seller</h2>

                <div className="seller-card-box">
                  <div className="user">
                    <img
                      className="pp"
                      src={dataUser?.img || "/img/person.jpg"}
                      alt={dataUser?.username || "Seller"}
                    />
                    <div className="info">
                      <a
                        href={`/profile/${dataUser?._id}`}
                        onClick={(e) => handleProfileClick(e, dataUser?._id)}
                        className="username-link"
                      >
                        <span>{dataUser?.username}</span>
                      </a>

                      {avgRating && (
                        <div className="stars">
                          <span>&#9733;</span>
                          <span className="rating-number">{avgRating}</span>
                          <span className="rating-count">
                            ({data.starNumber} reviews)
                          </span>
                        </div>
                      )}

                      {currentUser?._id !== data?.userId && (
                        <button
                          ref={buttonRef}
                          className={
                            isButtonFixed || window.innerWidth <= 770
                              ? "contact-btn fixed"
                              : "contact-btn"
                          }
                          onClick={handleContact}
                        >
                          <ChatBubbleOutlineIcon sx={{ fontSize: 17 }} />
                          <span>Contact Me</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="box">
                    <div className="items">
                      <div className="item">
                        <span className="title">From</span>
                        <span className="desc">
                          {dataUser?.country || "Bangladesh"}
                        </span>
                      </div>
                      <div className="item">
                        <span className="title">Response time</span>
                        <span className="desc">4 hours</span>
                      </div>
                      <div className="item">
                        <span className="title">Language</span>
                        <span className="desc">Bangla / English</span>
                      </div>
                      <div className="item">
                        <span className="title">Seller Confirmed Orders</span>
                        <span className="desc confirmed-highlight">
                          {dataUser?.totalConfirmedOrders ?? data.sales ?? 0}{" "}
                          {(dataUser?.totalConfirmedOrders ?? data.sales ?? 0) === 1
                            ? "order completed"
                            : "orders completed"}
                        </span>
                      </div>
                    </div>
                    {dataUser?.desc && (
                      <>
                        <hr />
                        <p>{dataUser.desc}</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            <Reviews gigId={id} />

            {data?.catagory && (
              <SimilarGigs category={data.catagory} currentGigId={id} />
            )}
          </div>

          <aside className="right">
            <div className="package-header">
              <span className="package-badge">Standard Package</span>
              <div className="price">
                <h3>{data.shortTitle}</h3>
                <h2>&#x09F3;{data.price}</h2>
              </div>
            </div>

            <p className="short-desc">
              {data.shortDesc || data.desc?.slice(0, 140)}
            </p>

            <div className="details">
              <div className="item">
                <img src="/img/clock.png" alt="" />
                <span>{data.deliveryTime} Days Delivery</span>
              </div>
              <div className="item">
                <img src="/img/recycle.png" alt="" />
                <span>{data.revisionNumber} Revisions</span>
              </div>
            </div>

            {data?.features &&
            Array.isArray(data.features) &&
            data.features.length > 0 ? (
              <div className="features">
                {data.features.map((feature, index) => (
                  <div className="item" key={index}>
                    <img src="/img/greencheck.png" alt="" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-features">No additional features listed</p>
            )}

            {isUserSeller ? (
              <div className="seller-notice">
                <WarningIcon sx={{ color: "#dc2626", fontSize: 20 }} />
                <span>You cannot purchase your own gig</span>
              </div>
            ) : (
              <div className="checkout-actions">
                <button className="continue-btn" onClick={handleContinue}>
                  Continue (&#x09F3;{data.price})
                </button>
                <button
                  type="button"
                  className="sidebar-contact-btn"
                  onClick={handleContact}
                >
                  <ChatBubbleOutlineIcon sx={{ fontSize: 18 }} />
                  <span>Contact Seller</span>
                </button>
              </div>
            )}

            <div className="trust-note">
              <VerifiedUserOutlinedIcon sx={{ fontSize: 16 }} />
              <span>Secure SSLCommerz checkout · Instant PDF receipt</span>
            </div>
          </aside>
        </div>
      ) : (
        "Data Loading.."
      )}

      {lightboxImg && (
        <div
          className="gig-lightbox-overlay"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="gig-lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={lightboxImg} alt="Enlarged gig preview" />
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setLightboxImg(null)}
              aria-label="Close preview"
            >
              &times;
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Gig;
