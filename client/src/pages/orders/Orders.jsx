import React, { useState } from "react";
import "./Orders.scss";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import newRequst from "../utils/newRequst.js";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import StarBorderRoundedIcon from "@mui/icons-material/StarBorderRounded";
import CloseIcon from "@mui/icons-material/Close";
import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner.jsx";

const STAR_LABELS = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

const Orders = () => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [reviewOrder, setReviewOrder] = useState(null);
  const [star, setStar] = useState(5);
  const [hoverStar, setHoverStar] = useState(0);
  const [desc, setDesc] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [reviewedGigs, setReviewedGigs] = useState({});

  const { isLoading, error, data } = useQuery({
    queryKey: ["orders"],
    queryFn: () =>
      newRequst.get(`/orders`).then((res) => {
        return res.data.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
      }),
  });

  const reviewMutation = useMutation({
    mutationFn: (payload) => newRequst.post("/reviews", payload),
    onSuccess: (_, variables) => {
      setReviewSuccess("Your review is live and the seller rating is updated!");
      setReviewError("");
      setReviewedGigs((prev) => ({ ...prev, [variables.gigId]: true }));
      queryClient.invalidateQueries(["reviews", variables.gigId]);
      queryClient.invalidateQueries(["gig", variables.gigId]);
    },
    onError: (err) => {
      const msg =
        err?.response?.data?.message ||
        (typeof err?.response?.data === "string" ? err.response.data : null) ||
        "Failed to submit review. Please try again.";
      setReviewSuccess("");
      setReviewError(msg);
      if (msg.toLowerCase().includes("already")) {
        setReviewedGigs((prev) =>
          reviewOrder ? { ...prev, [reviewOrder.gigId]: true } : prev
        );
      }
    },
  });

  const fetchUser = async (id) => {
    try {
      const response = await newRequst.get(`/users/${id}`);
      return response.data;
    } catch (err) {
      console.error("Error fetching user:", err);
      return null;
    }
  };

  const handleContact = async (order) => {
    const sellerId = order.sellerId;
    const buyerId = order.buyerId;
    const id = sellerId + buyerId;

    const otherUserId = currentUser.isSeller ? buyerId : sellerId;

    try {
      const otherUser = await fetchUser(otherUserId);
      const res = await newRequst.get(`/conversations/single/${id}`);
      if (res.data && res.data.id) {
        navigate(`/message/${res.data.id}`, {
          state: {
            otherUserName: otherUser.username,
            otherUserId: otherUserId,
          },
        });
      }
    } catch (err) {
      if (err.response && err.response.status === 404) {
        try {
          const res = await newRequst.post(`/conversations/`, {
            to: currentUser.isSeller ? buyerId : sellerId,
          });
          if (res.data && res.data.id) {
            const otherUser = await fetchUser(otherUserId);
            navigate(`/message/${res.data.id}`, {
              state: {
                otherUserName: otherUser.username,
                otherUserId: otherUserId,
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

  const handleDownloadReceipt = async (order) => {
    if (order.receiptUrl) {
      try {
        const downloadUrl = `${order.receiptUrl}?fl_attachment=true&dl=receipt_${order.payment_intent}.pdf`;
        window.open(downloadUrl, "_blank");
      } catch (err) {
        console.error("Error downloading receipt:", err);
        alert("Unable to download receipt. Please try again.");
      }
    } else {
      alert("No receipt available for this order.");
    }
  };

  const openReviewModal = (order) => {
    setReviewOrder(order);
    setStar(5);
    setHoverStar(0);
    setDesc("");
    setReviewError("");
    setReviewSuccess("");
  };

  const closeReviewModal = () => {
    setReviewOrder(null);
    setReviewError("");
    setReviewSuccess("");
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewOrder) return;
    if (!desc.trim()) {
      setReviewError("Please write a short comment about your experience.");
      return;
    }
    reviewMutation.mutate({
      gigId: reviewOrder.gigId,
      desc: desc.trim(),
      star,
    });
  };

  const activeStar = hoverStar || star;

  return (
    <div className="orders">
      <div className="container">
        <div className="title">
          <div>
            <h1>Orders</h1>
            <p className="subtitle">
              Track your purchases, download receipts, and rate sellers
            </p>
          </div>
        </div>

        {isLoading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="orders-state error">
            Something went wrong loading your orders.
          </div>
        ) : !data?.length ? (
          <div className="orders-state empty">
            You have no completed orders yet.
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Price</th>
                  <th>Contact</th>
                  <th>Paycheque</th>
                  {!currentUser?.isSeller && <th>Review</th>}
                </tr>
              </thead>
              <tbody>
                {data.map((order) => {
                  const isBuyerOfOrder = currentUser?._id === order.buyerId;
                  const alreadyReviewed = reviewedGigs[order.gigId];

                  return (
                    <tr key={order._id}>
                      <td>
                        <Link to={`/gig/${order.gigId}`}>
                          <img
                            className="image"
                            src={
                              order.img ||
                              "https://images.pexels.com/photos/270408/pexels-photo-270408.jpeg?auto=compress&cs=tinysrgb&w=1600"
                            }
                            alt={order.title}
                          />
                        </Link>
                      </td>
                      <td className="order-title">
                        <Link
                          to={`/gig/${order.gigId}`}
                          className="order-title-link"
                        >
                          {order.title}
                        </Link>
                      </td>
                      <td className="order-price">&#x09F3;{order.price}</td>
                      <td>
                        <button
                          type="button"
                          className="contact-icon-btn"
                          onClick={() => handleContact(order)}
                          title="Message"
                        >
                          <img
                            className="delete"
                            src="/img/message.png"
                            alt="Message"
                          />
                        </button>
                      </td>
                      <td>
                        {order.receiptUrl ? (
                          <button
                            type="button"
                            className="download-btn"
                            onClick={() => handleDownloadReceipt(order)}
                            title="Download Receipt"
                          >
                            <DownloadOutlinedIcon fontSize="small" />
                            <span>Receipt</span>
                          </button>
                        ) : (
                          <span className="no-receipt">No Receipt</span>
                        )}
                      </td>
                      {!currentUser?.isSeller && (
                        <td>
                          {isBuyerOfOrder ? (
                            alreadyReviewed ? (
                              <Link
                                to={`/gig/${order.gigId}#reviews-section`}
                                className="reviewed-link-pill"
                              >
                                Reviewed · View
                              </Link>
                            ) : (
                              <button
                                type="button"
                                className="review-btn"
                                onClick={() => openReviewModal(order)}
                              >
                                <StarRoundedIcon sx={{ fontSize: 16 }} />
                                <span>Rate &amp; Review</span>
                              </button>
                            )
                          ) : (
                            <span className="no-receipt">—</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {reviewOrder && (
        <div className="order-review-overlay" onClick={closeReviewModal}>
          <div
            className="order-review-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>Rate &amp; Review Service</h2>
                <p className="modal-gig-title">{reviewOrder.title}</p>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={closeReviewModal}
                aria-label="Close modal"
              >
                <CloseIcon fontSize="small" />
              </button>
            </div>

            {reviewSuccess ? (
              <div className="modal-feedback-state">
                <div className="feedback-banner success">{reviewSuccess}</div>
                <div className="modal-actions">
                  <Link
                    to={`/gig/${reviewOrder.gigId}#reviews-section`}
                    className="view-gig-btn"
                  >
                    View Review on Gig Page
                  </Link>
                  <button
                    type="button"
                    className="close-secondary-btn"
                    onClick={closeReviewModal}
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit}>
                <div className="modal-star-picker">
                  <span className="label">Select rating:</span>
                  <div
                    className="stars"
                    onMouseLeave={() => setHoverStar(0)}
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        className={`star-btn ${
                          value <= activeStar ? "filled" : ""
                        }`}
                        onMouseEnter={() => setHoverStar(value)}
                        onClick={() => setStar(value)}
                        aria-label={`Rate ${value} stars`}
                      >
                        {value <= activeStar ? (
                          <StarRoundedIcon sx={{ fontSize: 28 }} />
                        ) : (
                          <StarBorderRoundedIcon sx={{ fontSize: 28 }} />
                        )}
                      </button>
                    ))}
                  </div>
                  <span className="rating-badge">
                    {activeStar}/5 · {STAR_LABELS[activeStar]}
                  </span>
                </div>

                <textarea
                  rows={4}
                  value={desc}
                  onChange={(e) => {
                    setDesc(e.target.value);
                    if (reviewError) setReviewError("");
                  }}
                  placeholder="Share how the seller performed, delivery speed, and quality..."
                />

                {reviewError && (
                  <div className="feedback-banner error">
                    <span>{reviewError}</span>
                    {reviewError.toLowerCase().includes("already") && (
                      <Link
                        to={`/gig/${reviewOrder.gigId}#reviews-section`}
                        className="inline-link"
                      >
                        View reviews →
                      </Link>
                    )}
                  </div>
                )}

                <div className="modal-actions">
                  <button
                    type="button"
                    className="close-secondary-btn"
                    onClick={closeReviewModal}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="submit-review-btn"
                    disabled={reviewMutation.isPending}
                  >
                    {reviewMutation.isPending
                      ? "Submitting..."
                      : "Submit Review"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
