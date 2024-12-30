import React from "react";
import "./Orders.scss";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../utils/newRequst.js";



const Orders = () => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const navigate = useNavigate();

  const { isLoading, error, data } = useQuery({
    queryKey: ["orders"],
    queryFn: () =>
      newRequst.get(`/orders`).then((res) => {
        return res.data;
      }),
  });

  const handleContact = async (order) => {
    const sellerId = order.sellerId;
    const buyerId = order.buyerId;
    const id = sellerId + buyerId;

    try {
      // Check if the conversation already exists
      const res = await newRequst.get(`/conversations/single/${id}`);
      if (res.data && res.data.id) {
        navigate(`/message/${res.data.id}`);
      } else {
        console.error("Conversation ID is missing in the response.");
      }
    } catch (error) {
      if (error.response && error.response.status === 404) {
        try {
          // Create a new conversation if not found
          const res = await newRequst.post(`/conversations/`, {
            to: currentUser.isSeller ? buyerId : sellerId,
          });
          if (res.data && res.data.id) {
            navigate(`/message/${res.data.id}`);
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


  // Function to fetch user details by ID
const fetchUser = async (id) => {
  const response = await newRequst.get(`/users/${id}`);
  return response.data.username;
};

  return (
    <div className="orders">
      {isLoading ? (
        "Loading.."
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
                      state={{
                        otherUserName: fetchUser(
                          currentUser.isSeller ? order.buyerId : order.sellerId
                        ),
                      }}
                    />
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
