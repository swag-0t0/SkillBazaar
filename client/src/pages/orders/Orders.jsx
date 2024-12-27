import React from "react";
import "./Orders.scss";
import { Link } from "react-router-dom";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../utils/newRequst.js";

const Orders = () => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  const { isLoading, error, data} = useQuery({
    queryKey: ["orders"],
    queryFn: () =>
      newRequst.get(`/orders`).then((res) => {
        return res.data;
      }),
  });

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
            <tr>
              <th>Image</th>
              <th>Title</th>
              <th>Price</th>
              {/* {<th>{currentUser.isSeller ? "Buyer" : "Seller"}</th>} */}
              <th>Contact</th>
            </tr>

            {data?.map((order) => (
              <tr key={order._id}>
                <td>
                  <img
                    className="image"
                    src={order.img || "https://images.pexels.com/photos/270408/pexels-photo-270408.jpeg?auto=compress&cs=tinysrgb&w=1600"}
                    alt=""
                  />
                </td>
                <td>{order.title}</td>
                <td>{order.price}</td>
                {/* <td>2</td> */}
                <td>
                  <img className="delete" src="././img/message.png" alt="" />
                </td>
              </tr>
            ))}
          </table>
        </div>
      )}
    </div>
  );
};

export default Orders;
