import React, { useEffect, useState, useRef } from "react";
import "./Message.scss";
import { Link, useLocation, useParams, useNavigate } from "react-router-dom";
import moment from "moment";
import newRequst from "../utils/newRequst";
import upload from "../utils/upload";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner";
import AddToPhotosIcon from '@mui/icons-material/AddToPhotos';
import { io } from "socket.io-client";

// Function to fetch user details by ID
const fetchUser = async (id) => {
  const response = await newRequst.get(`/users/${id}`);
  return response.data;
};

// Add this helper function to check if a message is an image
const isImageMessage = (message) => {
  if (!message) return false;
  
  // Check if it's a Cloudinary URL with image resource type
  if (message.includes('cloudinary.com') && message.includes('/image/upload/')) {
    return true;
  }
  
  // Check for common image file extensions
  const imageExtensions = /\.(jpeg|jpg|gif|png|webp|svg|bmp|tiff)$/i;
  return imageExtensions.test(message);
};

// Add this function to format the last message display
const formatLastMessage = (message) => {
  if (!message) return '';
  
  if (isImageMessage(message)) {
    return '📷 Image';
  }
  
  // For text messages, truncate if too long
  return message.length > 20 ? message.substring(0, 20) + '...' : message;
};

const Message = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { otherUserName, otherUserId } = location.state || {}; // Get the other user's name and ID from state

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  const { isLoading, error, data } = useQuery({
    queryKey: ["messages", id],
    queryFn: () =>
      newRequst
        .get(`/messages/${id}`)
        .then((res) => {
          //console.log(res.data);
          return res.data;
        })
        .catch((err) => {
          console.error("Error fetching messages:", err);
          throw err;
        }),
  });

  const { data: conversations, error: convError } = useQuery({
    queryKey: ["conversations"],
    queryFn: () =>
      newRequst
        .get(`/conversations`)
        .then((res) => {
         // console.log(res.data);
          return res.data;
        })
        .catch((err) => {
          console.error("Error fetching conversations:", err);
          throw err;
        }),
  });

  const [usernames, setUsernames] = useState({});
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [socket, setSocket] = useState(null);
  const [arrivalMessage, setArrivalMessage] = useState(null);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      const messageContainer = messagesEndRef.current.parentElement;
      messageContainer.scrollTop = messageContainer.scrollHeight;
    }
  };

  useEffect(() => {
    if (conversations) {
      const userIds = new Set();
      conversations.forEach((conv) => {
        userIds.add(conv.sellerId);
        userIds.add(conv.buyerId);
      });
      userIds.forEach(async (id) => {
        try {
          const user = await fetchUser(id);
          setUsernames((prev) => ({ ...prev, [id]: user }));
        } catch (err) {
          console.error("Error fetching user:", err);
        }
      });
    }
  }, [conversations]);

  useEffect(() => {
    if (otherUserId) {
      setSelectedUserId(otherUserId);
    }
  }, [otherUserId]);

  useEffect(() => {
    scrollToBottom();
  }, [data]);

  // Add this useEffect for initial scroll
  useEffect(() => {
    // Small delay to ensure messages are rendered
    const timer = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(timer);
  }, []);

  // Initialize socket
  useEffect(() => {
    const newSocket = io("http://localhost:8800");
    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  // Add user to socket server
  useEffect(() => {
    if (socket && currentUser) {
      socket.emit("addUser", currentUser._id);
    }
  }, [socket, currentUser]);

  // Listen for incoming messages
  useEffect(() => {
    if (socket) {
      socket.on("getMessage", (data) => {
        setArrivalMessage({
          userId: data.senderId,
          desc: data.message,
          createdAt: Date.now(),
        });
      });
    }
  }, [socket]);

  // Update messages when new one arrives
  useEffect(() => {
    if (arrivalMessage && queryClient) {
      queryClient.setQueryData(["messages", id], (old) => {
        return old ? [...old, arrivalMessage] : [arrivalMessage];
      });
    }
  }, [arrivalMessage]);

  const handleAddFiles = async (e) => {
    e.preventDefault();
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (event) => {
      const file = event.target.files[0];
      if (file) {
        console.log("File selected:");
        const imageUrl = await upload(file);
       // console.log("Uploaded image URL:", imageUrl);
        // You can now use the imageUrl to send a message with the image
        mutation.mutate({
          conversationId: id,
          desc: imageUrl, // Send the image URL as the message
        });
      }
    };
    input.click();
  };

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (message) => {
      // Emit socket event
      if (socket) {
        const receiverId = currentUser.isSeller
          ? id.split(currentUser._id)[1]
          : id.split(currentUser._id)[0];
        
        socket.emit("sendMessage", {
          senderId: currentUser._id,
          receiverId,
          message: message.desc,
        });
      }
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

  const isImageUrl = (url) => {
    // Check if it's a Cloudinary URL with image resource type
    if (url.includes('cloudinary.com') && url.includes('/image/upload/')) {
      return true;
    }
    
    // Check for common image file extensions
    const imageExtensions = /\.(jpeg|jpg|gif|png|webp|svg|bmp|tiff)$/i;
    return imageExtensions.test(url);
  };

  const handleUserClick = (userId) => {
    setSelectedUserId(userId);
    const conversation = conversations.find(
      (conv) => conv.sellerId === userId || conv.buyerId === userId
    );
    if (conversation) {
      navigate(`/message/${conversation.sellerId + conversation.buyerId}`, {
        //passing the correct id(concatenated)
        state: { otherUserName: usernames[userId]?.username },
      });
    }
  };

  const handleDownload = async (url) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = url.substring(url.lastIndexOf("/") + 1);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error downloading the image:", error);
    }
  };
  const otherUser =
    usernames[
      currentUser.isSeller
        ? id.split(currentUser._id)[1]
        : id.split(currentUser._id)[0]
    ];
  const isToday = (date) => {
    const today = new Date();
    const messageDate = new Date(date);
    return (
      today.getDate() === messageDate.getDate() &&
      today.getMonth() === messageDate.getMonth() &&
      today.getFullYear() === messageDate.getFullYear()
    );
  };
  return (
    <div className="message">
      <div className="container">
        <span className="breadcrumbs">
          <Link to="/messages">MESSAGE</Link> &#8250;{" "}
          {otherUserName || "Unknown"} &#8250;
        </span>

        {isLoading ? (
         <LoadingSpinner />
        ) : error ? (
          "Something Went wrong"
        ) : (
          <>
            <div className="user-list">
              {Object.values(usernames)
                .filter((user) => user._id !== currentUser._id)
                .sort((a, b) => {
                  const convA = conversations?.find(
                    conv => conv.sellerId === a._id || conv.buyerId === a._id
                  );
                  const convB = conversations?.find(
                    conv => conv.sellerId === b._id || conv.buyerId === b._id
                  );
                  
                  return new Date(convB?.updatedAt || 0) - new Date(convA?.updatedAt || 0);
                })
                .map((user) => (
                  <div
                    className={`user-item ${
                      selectedUserId === user._id ? "selected" : ""
                    }`}
                    key={user._id}
                    onClick={() => handleUserClick(user._id)}
                  >
                    <img src={user.img || "../img/person.jpg"} alt="User" />
                    <div className="user-info">
                      <p className="username">{user.username}</p>
                      {conversations?.find(
                        conv => conv.sellerId === user._id || conv.buyerId === user._id
                      )?.lastMessage && (
                        <p className="last-message">
                          {formatLastMessage(
                            conversations.find(
                              conv => conv.sellerId === user._id || conv.buyerId === user._id
                            ).lastMessage
                          )}
                        </p>
                      )}
                      <p className="time">
                        {moment(
                          conversations?.find(
                            conv => conv.sellerId === user._id || conv.buyerId === user._id
                          )?.updatedAt
                        ).fromNow()}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
            <div className="messages">
              <div className="user-info">
                <img src={otherUser?.img || "../img/person.jpg"} alt="User" />
                <p>{otherUser?.username} </p>
                <p className="smaller">{otherUser?.email}</p>
                <p className="smaller">{otherUser?.country}</p>
              </div>

              {data?.map((m,index) => (
                <React.Fragment key={m._id}>
                  {index === 0 || !isToday(data[index - 1].createdAt) ? (
                    <div className="date-separator">
                      {isToday(m.createdAt)
                        ? "Today"
                        : moment(m.createdAt).format("MMMM D, YYYY")}
                    </div>
                  ) : null}
                  <div
                    className={
                      m.userId === currentUser._id ? "owner item" : "item"
                    }
                  >
                    <img
                      src={usernames[m.userId]?.img || "../img/person.jpg"}
                      alt="User"
                    />
                    {isImageUrl(m.desc) ? (
                      <div className="image-container">
                        <a
                          href={m.desc}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <img className="up-image" src={m.desc} alt="Image" />
                        </a>
                        <button
                          className="download-button"
                          onClick={() => handleDownload(m.desc)}
                        >
                          <img src="../../../img/download.png" alt="" />
                        </button>
                      </div>
                    ) : (
                      <p>{m.desc}</p>
                    )}
                  </div>
                </React.Fragment>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </>
        )}

        <form className="write" onSubmit={handleSubmit}>
          <button type="button" className="add-files" onClick={handleAddFiles}>
            <AddToPhotosIcon className="add-icon" />
          </button>

          <textarea
            name="message"
            placeholder="write something"
            id=""
            cols={30}
            rows={10}
            required
          ></textarea>

          <button type="submit" className="send-button">
            <img src="../img/send.png" alt="Send" className="send-icon" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Message;
