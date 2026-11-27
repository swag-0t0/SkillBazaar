import React, { useEffect, useState, useRef, useMemo } from "react";
import "./Message.scss";
import { Link, useLocation, useParams, useNavigate } from "react-router-dom";
import moment from "moment";
import newRequst from "../utils/newRequst";
import upload from "../utils/upload";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner";
import AddToPhotosIcon from "@mui/icons-material/AddToPhotos";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SearchIcon from "@mui/icons-material/Search";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import { io } from "socket.io-client";

const fetchUser = async (uid) => {
  const response = await newRequst.get(`/users/${uid}`);
  return response.data;
};

const isImageMessage = (message) => {
  if (!message) return false;
  if (message.includes("cloudinary.com") && message.includes("/image/upload/")) {
    return true;
  }
  const imageExtensions = /\.(jpeg|jpg|gif|png|webp|svg|bmp|tiff)$/i;
  return imageExtensions.test(message);
};

const formatLastMessage = (message) => {
  if (!message) return "No messages yet";
  if (isImageMessage(message)) {
    return "📷 Image";
  }
  return message.length > 32 ? message.substring(0, 32) + "..." : message;
};

const Message = () => {
  const { id: routeId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { otherUserName, otherUserId } = location.state || {};

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  const [usersMap, setUsersMap] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [messageText, setMessageText] = useState("");
  const [socket, setSocket] = useState(null);
  const [arrivalMessage, setArrivalMessage] = useState(null);
  const [mobileShowChat, setMobileShowChat] = useState(Boolean(routeId));

  const messagesEndRef = useRef(null);

  const {
    data: conversations,
    isLoading: convLoading,
    error: convError,
  } = useQuery({
    queryKey: ["conversations"],
    queryFn: () =>
      newRequst
        .get(`/conversations`)
        .then((res) => res.data)
        .catch((err) => {
          console.error("Error fetching conversations:", err);
          throw err;
        }),
    enabled: !!currentUser,
  });

  const sortedConversations = useMemo(() => {
    if (!Array.isArray(conversations)) return [];
    return [...conversations].sort(
      (a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)
    );
  }, [conversations]);

  const activeId = routeId || sortedConversations[0]?.id || null;

  useEffect(() => {
    if (routeId) {
      setMobileShowChat(true);
    }
  }, [routeId]);

  const {
    isLoading,
    error,
    data: messagesData,
  } = useQuery({
    queryKey: ["messages", activeId],
    queryFn: () =>
      newRequst
        .get(`/messages/${activeId}`)
        .then((res) => res.data)
        .catch((err) => {
          console.error("Error fetching messages:", err);
          throw err;
        }),
    enabled: !!activeId,
  });

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      const container = messagesEndRef.current.parentElement;
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    }
  };

  useEffect(() => {
    if (conversations && currentUser) {
      const userIds = new Set();
      conversations.forEach((conv) => {
        userIds.add(conv.sellerId);
        userIds.add(conv.buyerId);
      });
      if (otherUserId) {
        userIds.add(otherUserId);
      }
      userIds.forEach(async (uid) => {
        if (!uid || usersMap[uid]) return;
        try {
          const user = await fetchUser(uid);
          setUsersMap((prev) => ({ ...prev, [uid]: user }));
        } catch (err) {
          console.error("Error fetching user:", err);
        }
      });
    }
  }, [conversations, otherUserId]);

  useEffect(() => {
    scrollToBottom();
  }, [messagesData, activeId]);

  useEffect(() => {
    const timer = setTimeout(scrollToBottom, 120);
    return () => clearTimeout(timer);
  }, [activeId]);

  useEffect(() => {
    const newSocket = io(
      import.meta.env.VITE_SERVER_URL || "http://localhost:8800"
    );
    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (socket && currentUser) {
      socket.emit("addUser", currentUser._id);
    }
  }, [socket, currentUser]);

  useEffect(() => {
    if (!socket) return;
    const handleGetMessage = (incoming) => {
      setArrivalMessage({
        userId: incoming.senderId,
        desc: incoming.message,
        createdAt: Date.now(),
      });
    };
    socket.on("getMessage", handleGetMessage);
    return () => {
      socket.off("getMessage", handleGetMessage);
    };
  }, [socket]);

  useEffect(() => {
    if (arrivalMessage && queryClient) {
      if (activeId && arrivalMessage.userId === derivedOtherUserId) {
        queryClient.setQueryData(["messages", activeId], (old) =>
          old ? [...old, arrivalMessage] : [arrivalMessage]
        );
      }
      queryClient.invalidateQueries(["conversations"]);
    }
  }, [arrivalMessage]);

  const markReadMutation = useMutation({
    mutationFn: (convId) => newRequst.put(`/conversations/${convId}`),
    onSuccess: () => {
      queryClient.invalidateQueries(["conversations"]);
    },
  });

  const activeConversation = sortedConversations.find(
    (c) => c.id === activeId
  );

  const getOtherUserId = (conv) => {
    if (!conv || !currentUser) return null;
    return conv.sellerId === currentUser._id ? conv.buyerId : conv.sellerId;
  };

  const derivedOtherUserId = useMemo(() => {
    if (activeConversation) return getOtherUserId(activeConversation);
    if (otherUserId) return otherUserId;
    if (activeId && currentUser) {
      return currentUser.isSeller
        ? activeId.split(currentUser._id)[1]
        : activeId.split(currentUser._id)[0];
    }
    return null;
  }, [activeConversation, otherUserId, activeId, currentUser]);

  const otherUser = derivedOtherUserId ? usersMap[derivedOtherUserId] : null;

  useEffect(() => {
    if (!activeConversation || !currentUser) return;
    const isUnread =
      (currentUser.isSeller && !activeConversation.readBySeller) ||
      (!currentUser.isSeller && !activeConversation.readByBuyer);

    if (isUnread && !markReadMutation.isPending) {
      markReadMutation.mutate(activeConversation.id);
    }
  }, [activeConversation?.id]);

  const mutation = useMutation({
    mutationFn: (message) => {
      if (socket && derivedOtherUserId && currentUser) {
        socket.emit("sendMessage", {
          senderId: currentUser._id,
          receiverId: derivedOtherUserId,
          message: message.desc,
        });
      }
      return newRequst.post(`/messages`, message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["messages", activeId]);
      queryClient.invalidateQueries(["conversations"]);
    },
    onError: (err) => {
      console.error("Error sending message:", err);
    },
  });

  const handleAddFiles = async (e) => {
    e.preventDefault();
    if (!activeId) return;

    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (event) => {
      const file = event.target.files[0];
      if (file) {
        const imageUrl = await upload(file);
        if (imageUrl) {
          mutation.mutate({
            conversationId: activeId,
            desc: imageUrl,
          });
        }
      }
    };
    input.click();
  };

  const sendCurrentMessage = () => {
    const trimmed = messageText.trim();
    if (!trimmed || !activeId) return;
    mutation.mutate({
      conversationId: activeId,
      desc: trimmed,
    });
    setMessageText("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendCurrentMessage();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendCurrentMessage();
    }
  };

  const handleConversationSelect = (conv) => {
    const partnerId = getOtherUserId(conv);
    const partner = usersMap[partnerId];
    setMobileShowChat(true);

    const isUnread =
      (currentUser?.isSeller && !conv.readBySeller) ||
      (!currentUser?.isSeller && !conv.readByBuyer);
    if (isUnread) {
      markReadMutation.mutate(conv.id);
    }

    navigate(`/message/${conv.id}`, {
      state: {
        otherUserName: partner?.username,
        otherUserId: partnerId,
      },
    });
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
    } catch (err) {
      console.error("Error downloading the image:", err);
    }
  };

  const isToday = (date) => {
    const today = new Date();
    const messageDate = new Date(date);
    return (
      today.getDate() === messageDate.getDate() &&
      today.getMonth() === messageDate.getMonth() &&
      today.getFullYear() === messageDate.getFullYear()
    );
  };

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sortedConversations;
    return sortedConversations.filter((conv) => {
      const partner = usersMap[getOtherUserId(conv)];
      const nameMatch = partner?.username?.toLowerCase().includes(q);
      const msgMatch = conv.lastMessage?.toLowerCase().includes(q);
      return nameMatch || msgMatch;
    });
  }, [sortedConversations, searchQuery, usersMap]);

  if (!currentUser) {
    return (
      <div className="messenger-page">
        <div className="messenger-empty-state">
          <ChatBubbleOutlineIcon className="empty-icon" />
          <h2>Sign in to view your messages</h2>
          <Link to="/login" className="empty-cta">
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="messenger-page">
      <div className={`chat-workspace ${mobileShowChat ? "show-chat" : ""}`}>
        <aside className="user-list">
          <div className="sidebar-header">
            <div className="sidebar-title-row">
              <h2>Messages</h2>
              <span className="conv-count">{sortedConversations.length}</span>
            </div>
            <div className="sidebar-search">
              <SearchIcon className="search-icon" fontSize="small" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="user-items-scroll">
            {convLoading ? (
              <LoadingSpinner />
            ) : convError ? (
              <div className="sidebar-state error">
                Could not load conversations
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="sidebar-state">
                {searchQuery
                  ? "No matching conversations"
                  : "No conversations yet"}
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const partnerId = getOtherUserId(conv);
                const partner = usersMap[partnerId];
                const isSelected = conv.id === activeId;
                const isUnread =
                  (currentUser.isSeller && !conv.readBySeller) ||
                  (!currentUser.isSeller && !conv.readByBuyer);

                return (
                  <div
                    className={`user-item ${isSelected ? "selected" : ""} ${
                      isUnread ? "unread" : ""
                    }`}
                    key={conv.id}
                    onClick={() => handleConversationSelect(conv)}
                  >
                    <img
                      src={partner?.img || "/img/person.jpg"}
                      alt={partner?.username || "User"}
                    />
                    <div className="user-info">
                      <div className="user-top-line">
                        <p className="username">
                          {partner?.username || "Loading..."}
                        </p>
                        {conv.updatedAt && (
                          <span className="time">
                            {moment(conv.updatedAt).fromNow()}
                          </span>
                        )}
                      </div>
                      <div className="user-bottom-line">
                        <p className="last-message">
                          {formatLastMessage(conv.lastMessage)}
                        </p>
                        {isUnread && <span className="unread-dot" />}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        <section className="chat-main">
          {!activeId ? (
            <div className="messenger-empty-state">
              <ChatBubbleOutlineIcon className="empty-icon" />
              <h2>Your Messenger</h2>
              <p>
                Select a conversation from the left or message a seller from any
                gig or profile page to start chatting.
              </p>
              <Link to="/gigs" className="empty-cta">
                Browse Gigs
              </Link>
            </div>
          ) : (
            <>
              <div className="chat-partner-header">
                <div className="partner-left">
                  <button
                    type="button"
                    className="mobile-back-btn"
                    onClick={() => setMobileShowChat(false)}
                    aria-label="Back to conversations"
                  >
                    <ArrowBackIcon fontSize="small" />
                  </button>
                  <img
                    src={otherUser?.img || "/img/person.jpg"}
                    alt={otherUser?.username || otherUserName || "User"}
                  />
                  <div className="partner-meta">
                    <h3>
                      {otherUser?.username || otherUserName || "Conversation"}
                    </h3>
                    <p>
                      {[otherUser?.email, otherUser?.country]
                        .filter(Boolean)
                        .join(" · ") || "Direct Message"}
                    </p>
                  </div>
                </div>

                {derivedOtherUserId && (
                  <Link
                    to={`/profile/${derivedOtherUserId}`}
                    className="view-profile-btn"
                  >
                    View Profile
                  </Link>
                )}
              </div>

              <div className="chat-messages">
                {isLoading ? (
                  <LoadingSpinner />
                ) : error ? (
                  <div className="chat-error">
                    Something went wrong loading messages.
                  </div>
                ) : messagesData?.length === 0 ? (
                  <div className="chat-start-hint">
                    Say hello to{" "}
                    <strong>
                      {otherUser?.username || otherUserName || "your partner"}
                    </strong>{" "}
                    below!
                  </div>
                ) : (
                  messagesData?.map((m, index) => (
                    <React.Fragment key={m._id || index}>
                      {(index === 0 ||
                        !isToday(messagesData[index - 1].createdAt)) && (
                        <div className="date-separator">
                          <span>
                            {isToday(m.createdAt)
                              ? "Today"
                              : moment(m.createdAt).format("MMMM D, YYYY")}
                          </span>
                        </div>
                      )}
                      <div
                        className={
                          m.userId === currentUser._id ? "owner item" : "item"
                        }
                      >
                        <img
                          className="msg-avatar"
                          src={usersMap[m.userId]?.img || "/img/person.jpg"}
                          alt="User"
                        />
                        {isImageMessage(m.desc) ? (
                          <div className="image-container">
                            <a
                              href={m.desc}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <img
                                className="up-image"
                                src={m.desc}
                                alt="Attachment"
                              />
                            </a>
                            <button
                              type="button"
                              className="download-button"
                              onClick={() => handleDownload(m.desc)}
                              title="Download image"
                            >
                              <img src="/img/download.png" alt="Download" />
                            </button>
                          </div>
                        ) : (
                          <p className="bubble">{m.desc}</p>
                        )}
                      </div>
                    </React.Fragment>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <form className="write" onSubmit={handleSubmit}>
                <button
                  type="button"
                  className="add-files"
                  onClick={handleAddFiles}
                  title="Attach image"
                >
                  <AddToPhotosIcon className="add-icon" />
                </button>

                <textarea
                  name="message"
                  placeholder="Type a message... (Enter to send, Shift+Enter for new line)"
                  rows={1}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  required
                />

                <button
                  type="submit"
                  className="send-button"
                  title="Send message"
                  disabled={!messageText.trim() || mutation.isPending}
                >
                  <img
                    src="/img/send.png"
                    alt="Send"
                    className="send-icon"
                  />
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default Message;
