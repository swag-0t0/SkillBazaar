import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../utils/newRequst";
import "./pay.scss";
import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner.jsx";


const Pay = () => {
  const { id: paramId } = useParams(); // Get the gigID from the URL
  const [id, setId] = useState(paramId);
  const navigate = useNavigate(); // Initialize navigate
  const location = useLocation(); // Initialize location

  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || {}; // Get the logged-in user from localStorage

  useEffect(() => {
    if (!paramId) {
      console.log("Gig ID not found in URL. Fetching from payment database...");
      newRequst
        .get(`/payment/payment-id?userId=${currentUser._id}`)
        .then((res) => {
          setId(res.data.gigId);
         // console.log("Fetched Gig ID:", res.data.gigId);
        })
        .catch((error) => {
          console.error("Error fetching Gig ID:", error);
        });
    }
  }, [paramId, currentUser._id]);

  useEffect(() => {
    //console.log("Gig ID:", id);
  }, [id]);

  const [formData, setFormData] = useState({
    address: "",
    district: "",
    postcode: "",
    phoneNumber: "",
  });

  const [formErrors, setFormErrors] = useState({
    phoneNumber: ""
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
        .then((res) => {
          return res.data;
        }),

  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "phoneNumber") {
      // Allow only digits and max 11 characters
      const digitsOnly = value.replace(/\D/g, "").slice(0, 11);
      setFormData({
        ...formData,
        [name]: digitsOnly
      });
      if (formErrors[name]) {
        setFormErrors({
          ...formErrors,
          [name]: ""
        });
      }
      return;
    }
    setFormData({
      ...formData,
      [name]: value
    });
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: ""
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormErrors({ phoneNumber: "" }); // Clear previous errors
    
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

      // Step 2: Initialize SSLCommerz payment gateway


      const response = await newRequst.post(`/orders/create-payment-intent/${responsesave.data._id}`, {
        gigId: id,
        userId: currentUser._id,
      });
   
      // Step 3: Redirect to the SSLCommerz payment gateway
      if (response.data.paymentUrl) {
        window.location.href = response.data.paymentUrl;
      } else {
        console.error("Payment URL not found in response");
      }
    } catch (error) {
      if (error.response?.data?.field === 'phoneNumber') {
        setFormErrors(prev => ({
          ...prev,
          phoneNumber: error.response.data.message
        }));
        return; // Stop execution if there's a phone number error
      }
      console.error("Error initiating payment:", error);
    }
  };

  return (
    <div className="payment-card">
      {isLoading ? (
        <LoadingSpinner/>
      ) : error ? (
        "Error fetching payment details"
      ) : (
        <form onSubmit={handleSubmit}>
          <h2>Payment Details</h2>
          <div className="form-group">
            <label>Total Amount:</label>
            <p>{paymentDetails?.total_amount}</p>
          </div>
          <div className="form-group">
            <label>Currency:</label>
            <p>{paymentDetails?.currency}</p>
          </div>
          <div className="form-group">
            <label>Transaction ID:</label>
            <p>{paymentDetails?.tran_id}</p>
          </div>
          <div className="form-group">
            <label>Customer Name:</label>
            <p>{paymentDetails?.cus_name}</p>
          </div>
          <div className="form-group">
            <label>Customer Email:</label>
            <p>{paymentDetails?.cus_email}</p>
          </div>
          <div className="form-group">
            <label>Current Address:</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>District:</label>
            <input
              type="text"
              name="district"
              value={formData.district}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Postcode:</label>
            <input
              type="text"
              name="postcode"
              value={formData.postcode}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Phone Number:</label>
            <input
              type="text"
              name="phoneNumber"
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
          <button type="submit">Pay Now</button>
        </form>
      )}
    </div>
  );
};

export default Pay;