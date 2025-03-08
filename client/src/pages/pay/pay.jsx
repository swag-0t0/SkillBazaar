import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../utils/newRequst";
import "./Pay.scss";

const Pay = () => {
  const { id: paramId } = useParams(); // Get the gigID from the URL
  const [id, setId] = useState(paramId);
  const navigate = useNavigate(); // Initialize navigate
  const location = useLocation(); // Initialize location

 // console.log("Gig ID:", id);
  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || {}; // Get the logged-in user from localStorage

  useEffect(() => {
    if (!paramId) {
      console.log("Gig ID not found in URL. Fetching from payment database...");
      newRequst
        .get(`/payment/payment-id?userId=${currentUser._id}`)
        .then((res) => {
          setId(res.data.gigId);
          console.log("Fetched Gig ID:", res.data.gigId);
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
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    console.log("pay now button clicked");
    e.preventDefault();
    try {
      const paymentData = {
        ...paymentDetails,
        ...formData,
        userId: currentUser._id,
        gigId: id,
      };
    //  console.log("Payment Data:", paymentData); // Log all the data in the console

      const response = await newRequst.post(        // Send the payment data to the server
        `/payment/create-payment/${id}`,
        paymentData
      );
      console.log("Payment Data stored:", paymentData);
      // window.location.href = response.data.paymentUrl;
      navigate(`/pay/${id}`, { state: { paymentStatus: "success" } });

      //console.log("Payment Data:", paymentData);
    } catch (error) {
      console.error("Error initiating payment:", error);
    }
  };
  // Handle payment status after redirection
  useEffect(() => {
    if (location.state?.paymentStatus === "success") {
      alert("Payment successful!");
    }
  }, [location.state]);



  return (
    <div className="payment-card">
      {isLoading ? (
        "Loading..."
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
              value={formData?.address}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>District:</label>
            <input
              type="text"
              name="district"
              value={formData?.district}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Postcode:</label>
            <input
              type="text"
              name="postcode"
              value={formData?.postcode}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Phone Number:</label>
            <input
              type="text"
              name="phoneNumber"
              value={formData?.phoneNumber}
              onChange={handleChange}
              required
            />
          </div>
          <button type="submit">Pay Now</button>
        </form>
      )}
    </div>
  );
};

export default Pay;
