import React from "react";
import "./Message.scss";
import { Link, useLocation, useParams } from "react-router-dom";
import moment from "moment";
import newRequst from "../utils/newRequst";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const Message = () => {
  const { id } = useParams();
  const location = useLocation(); const { otherUserName } = location.state || {}; // Get the other user's name from state

  const currentUser = JSON.parse(localStorage.getItem("currentUser"))


  const { isLoading, error, data } = useQuery({
    queryKey: ["messages",id],
    queryFn: () =>
      newRequst.get(`/messages/${id}`).then((res) => {
        console.log(res.data);
        return res.data;
      }),
  });
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (message) => {
      return newRequst.post(`/messages`, message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["messages"]);
    },
    onError: (error) => {
      console.error("Error in mutation:", error);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const message = e.target.message.value.trim();
    if (!message) {
      console.error("Message cannot be empty!");
      return;
    }
    mutation.mutate({
      conversationId: id,
      desc: message,
    });
    e.target.message.value = "";
  };

  const otherUser = data?.find((m) => m.userId._id !== currentUser._id); 
  const otheruserId = otherUser?.userId || "Unknown User"; 
  
  
  return (
    <div className="message">
      <div className="container">
        <span className="breadcrumbs">
          <Link to="/messages">MESSAGE</Link> &#8250; {otherUserName || otheruserId || "Unkonown"} &#8250;
        </span>
        {isLoading ? (
          "Loading..."
        ) : error ? (
          "Something Went wrong"
        ) : (
          <div className="messages">
            {data?.map((m) => (
              <div className={m.userId === currentUser._id ? "owner item":"item"} key={m._id}>
                <img src="../img/person.jpg" alt="" />
                <p>{m.desc}</p>
              </div>
            ))}
          </div>
        )}

        <form className="write" onSubmit={handleSubmit}>
          <textarea
            name="message"
            placeholder="write something"
            id=""
            cols={30}
            rows={10}
            required
          ></textarea>

          <button type="submit" className="send-button">
            <img     
              src="../img/send.png"
              alt="Send"
              className="send-icon"
            />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Message;
