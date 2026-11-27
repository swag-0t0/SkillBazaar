import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../utils/newRequst";
import "./pay.scss";
import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner.jsx";

const Pay = () => {
  const { id: paramId } = useParams();
  const [id, setId] = useState(paramId);
  const navigate = useNavigate();
  const location = useLocation();

  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || {};

  useEffect(() => {
    if (!paramId) {
      newRequst
        .get(`/payment/payment-id?userId=${currentUser._id}`)
        .then((res) => {
          setId(res.data.gigId);
        })
        .catch((error) => {
          console.error("Error fetching Gig ID:", error);
        });
    }
  }, [paramId, currentUser._id]);

  const [formData, setFormData] = useState({
    address: "",
    district: "",
    postcode: "",
    phoneNumber: "",
  });

  const [formErrors, setFormErrors] = useState({
    phoneNumber: "",
  });

  const {
    isLoading,
    error,
    data: paymentDetails,
  } = useQuery({
    queryKey: ["paymentDetails", id, currentUser._id],
    queryFn: () =>
      newRequst
        .get(`/payment/payment-details/${id}?userId=${currentUser._id}`)
        .then((res) => res.data),
    enabled: !!id,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "phoneNumber") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 11);
      setFormData({
        ...formData,
        [name]: digitsOnly,
      });
      if (formErrors[name]) {
        setFormErrors({
          ...formErrors,
          [name]: "",
        });
      }
      return;
    }
    setFormData({
      ...formData,
      [name]: value,
    });
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: "",
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormErrors({ phoneNumber: "" });

    try {
      const paymentData = {
        ...paymentDetails,
        ...formData,
        userId: currentUser._id,
        gigId: id,
      };

      const responsesave = await newRequst.post(
        `/payment/create-payment/${id}`,
        paymentData
      );

      const response = await newRequst.post(
        `/orders/create-payment-intent/${responsesave.data._id}`,
        {
          gigId: id,
          userId: currentUser._id,
        }
      );

      if (response.data.paymentUrl) {
        window.location.href = response.data.paymentUrl;
      } else {
        console.error("Payment URL not found in response");
      }
    } catch (err) {
      if (err.response?.data?.field === "phoneNumber") {
        setFormErrors((prev) => ({
          ...prev,
          phoneNumber: err.response.data.message,
        }));
        return;
      }
      console.error("Error initiating payment:", err);
    }
  };

  return (
    <div className="pay-page">
      <div className="payment-card">
        {isLoading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="pay-error">Error fetching payment details.</div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="pay-header">
              <span className="badge">Secure Checkout</span>
              <h2>Payment Details</h2>
            </div>

            <div className="order-summary-grid">
              <div className="summary-row">
                <label>Total Amount</label>
                <p className="amount">
                  {paymentDetails?.total_amount} {paymentDetails?.currency}
                </p>
              </div>
              <div className="summary-row">
                <label>Transaction ID</label>
                <p className="mono">{paymentDetails?.tran_id}</p>
              </div>
              <div className="summary-row">
                <label>Customer Name</label>
                <p>{paymentDetails?.cus_name}</p>
              </div>
              <div className="summary-row">
                <label>Customer Email</label>
                <p>{paymentDetails?.cus_email}</p>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="address">Current Address</label>
              <input
                id="address"
                type="text"
                name="address"
                placeholder="House, road, area"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>

            <div className="two-col">
              <div className="form-group">
                <label htmlFor="district">District</label>
                <input
                  id="district"
                  type="text"
                  name="district"
                  placeholder="e.g. Dhaka"
                  value={formData.district}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="postcode">Postcode</label>
                <input
                  id="postcode"
                  type="text"
                  name="postcode"
                  placeholder="e.g. 1207"
                  value={formData.postcode}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="phoneNumber">Phone Number (11 digits)</label>
              <input
                id="phoneNumber"
                type="text"
                name="phoneNumber"
                placeholder="01XXXXXXXXX"
                value={formData.phoneNumber}
                onChange={handleChange}
                required
                maxLength={11}
                pattern="\d{11}"
                className={formErrors.phoneNumber ? "error" : ""}
              />
              {formErrors.phoneNumber && (
                <span className="error-message">{formErrors.phoneNumber}</span>
              )}
            </div>

            <button type="submit" className="pay-submit-btn">
              Pay Now with SSLCommerz
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Pay;
