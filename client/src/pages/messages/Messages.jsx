import React, { useEffect, useState } from "react";
import "./Messages.scss";
import { Link } from "react-router-dom";
import newRequst from "../utils/newRequst";
import moment from "moment";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner";

// Function to fetch user details by ID
const fetchUser = async (id) => {
  const response = await newRequst.get(`/users/${id}`);
  return response.data.username;
};
const Messages = () => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
 // console.log(currentUser);
  const { isLoading, error, data } = useQuery({
    queryKey: ["conversations"],
    queryFn: () =>
      newRequst.get(`/conversations`).then((res) => {
        return res.data;
      }),
  });

  const [usernames, setUsernames] = useState({});
  useEffect(() => {
    if (data) {
      const userIds = new Set(
        data.map((c) => (currentUser.isSeller ? c.buyerId : c.sellerId))
      );
      userIds.forEach(async (id) => {
        const username = await fetchUser(id);
        setUsernames((prev) => ({ ...prev, [id]: username }));
      });
    }
  }, [data, currentUser.isSeller]);

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (id) => {
      return newRequst.put(`/conversations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["conversations"]);
    },
  });

  const handleRead = (id) => {
   // console.log("Marking as read for ID:", id);
    mutation.mutate(id, {
      onSuccess: (data) => {
        //console.log("Mutation successful:", data);
        queryClient.invalidateQueries(["conversations"]);
      },
    });
  };

  return (
    <div className="messages">
      {isLoading ? (
        <LoadingSpinner />
      ) : error ? (
        "Something Went Wrong!"
      ) : (
        <div className="container">
          <div className="title">
            <h1>Messages</h1>
          </div>

          <table>
            <thead>
              <tr>
                <th>{currentUser.isSeller ? "Buyer" : "Seller"}</th>
                <th>Last Message</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data
                ?.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
                .map((c) => (
                  <tr
                    key={c.id} // Add key prop for React list rendering
                    className={
                      ((currentUser.isSeller && !c.readBySeller) ||
                        (!currentUser.isSeller && !c.readByBuyer)) &&
                      "active"
                    }
                  >
                    <td className="user-info">
                      <img
                        src={
                          usernames[currentUser.isSeller ? c.buyerId : c.sellerId]
                            ?.img || "../img/person.jpg"
                        }
                        alt="User"
                        className="user-image"
                      />

                      {usernames[currentUser.isSeller ? c.buyerId : c.sellerId]}
                    </td>
                    <td>
                      <Link
                        to={`/message/${c.id}`}
                        className="link"
                        state={{
                          otherUserName:
                            usernames[
                              currentUser.isSeller ? c.buyerId : c.sellerId
                            ],
                        }}
                      >
                        {c?.lastMessage?.substring(0, 100)}...
                      </Link>
                    </td>
                    <td>{moment(c.updatedAt).fromNow()}</td>
                    <td>
                      {((currentUser.isSeller && !c.readBySeller) ||
                        (!currentUser.isSeller && !c.readByBuyer)) && (
                        <button onClick={() => handleRead(c.id)}>
                          Mark as Read
                        </button>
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

export default Messages;
