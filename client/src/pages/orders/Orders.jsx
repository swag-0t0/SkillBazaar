import React from "react";
import "./Orders.scss";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../utils/newRequst.js";
import { Download } from "@mui/icons-material";
import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner.jsx";


const Orders = () => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const navigate = useNavigate();
  const [usernames, setUsernames] = React.useState({});

  const { isLoading, error, data } = useQuery({
    queryKey: ["orders"],
    queryFn: () =>
      newRequst.get(`/orders`).then((res) => {
        return res.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }),
  });

  // Function to fetch user details by ID
  const fetchUser = async (id) => {
    try {
      const response = await newRequst.get(`/users/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching user:", error);
      return null;
    }
  };

  const handleContact = async (order) => {
    const sellerId = order.sellerId;
    const buyerId = order.buyerId;
    const id = sellerId + buyerId;

    // Determine which user to fetch (seller or buyer)
    const otherUserId = currentUser.isSeller ? buyerId : sellerId;
    
    try {
      // Fetch the other user's details
      const otherUser = await fetchUser(otherUserId);
      
      // Check if conversation exists
      const res = await newRequst.get(`/conversations/single/${id}`);
      if (res.data && res.data.id) {
        navigate(`/message/${res.data.id}`, {
          state: { 
            otherUserName: otherUser.username,
            otherUserId: otherUserId
          }
        });
      } else {
        console.error("Conversation ID is missing in the response.");
      }
    } catch (error) {
      if (error.response && error.response.status === 404) {
        try {
          // Create new conversation
          const res = await newRequst.post(`/conversations/`, {
            to: currentUser.isSeller ? buyerId : sellerId,
          });
          if (res.data && res.data.id) {
            const otherUser = await fetchUser(otherUserId);
            navigate(`/message/${res.data.id}`, {
              state: { 
                otherUserName: otherUser.username,
                otherUserId: otherUserId
              }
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

  const handleDownloadReceipt = async (order) => {
    console.log("Order data:", order); // Debug log

    if (order.receiptUrl) {
      try {
        const downloadUrl = `${order.receiptUrl}?fl_attachment=true&dl=receipt_${order.payment_intent}.pdf`;
        window.open(downloadUrl, '_blank');
      } catch (error) {
        console.error("Error downloading receipt:", error);
        alert("Unable to download receipt. Please try again.");
      }
    } else {
      alert("No receipt available for this order.");
    }
  };

  return (
    <div className="orders">
      {isLoading ? (
        <LoadingSpinner />
      ) : error ? (
        "Something Went Wrong"
      ) : (
        <div className="container">
          <div className="title">
            <h1>Orders</h1>
          </div>
          <table>
            <thead>
              <tr>
                <th>Image</th>
                <th>Title</th>
                <th>Price</th>
                <th>Contact</th>
                <th>Paycheque</th>
              </tr>
            </thead>
            <tbody>
              {data?.map((order) => (
                <tr key={order._id}>
                  <td>
                    <img
                      className="image"
                      src={
                        order.img ||
                        "https://images.pexels.com/photos/270408/pexels-photo-270408.jpeg?auto=compress&cs=tinysrgb&w=1600"
                      }
                      alt=""
                    />
                  </td>
                  <td>{order.title}</td>
                  <td>{order.price}</td>
                  <td>
                    <img
                      className="delete"
                      src="././img/message.png"
                      alt=""
                      onClick={() => handleContact(order)}
                    />
                  </td>
                  <td>
                    {order.receiptUrl ? (
                      <button 
                        className="download-btn"
                        onClick={() => handleDownloadReceipt(order)}
                        title="Download Receipt"
                      >
                        <Download />
                      </button>
                    ) : (
                      <span className="no-receipt">No Receipt</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Orders;
