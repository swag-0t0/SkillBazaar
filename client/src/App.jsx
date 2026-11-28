import React from "react";
import Navbar from "./components/navbar/Navbar.jsx";
import Footer from "./components/footer/Footer.jsx";
import Home from "./pages/home/Home";
import Gigs from "./pages/gigs/Gigs";
import Gig from "./pages/gig/Gig";
import Add from "./pages/add/Add";
import Message from "./pages/message/Message";
import MyGigs from "./pages/mygigs/myGigs";
import Login from "./pages/login/Login.jsx";
import Register from "./pages/register/Register.jsx";
import Pay from "./pages/pay/pay.jsx";
import Paymentsuccess from "./pages/pay/success/Success.jsx";
import Profile from "./pages/profile/Profile.jsx";
import EditProfile from "./pages/editprofile/EditProfile.jsx";
import Favourites from "./pages/favourites/Favourites.jsx";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./app.scss";
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  useLocation,
} from "react-router-dom";

const OrdersRedirect = () => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!currentUser?._id) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={`/profile/${currentUser._id}?tab=orders`} replace />;
};

const RequireAuth = ({ children }) => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  const location = useLocation();
  if (!currentUser?._id) {
    return (
      <Navigate
        to="/login"
        state={{ from: `${location.pathname}${location.search}` }}
        replace
      />
    );
  }
  return children;
};

const App = () => {
  const queryClient = new QueryClient();

  const Layout = () => {
    const { pathname } = useLocation();
    const isMessengerPage =
      pathname === "/messages" || pathname.startsWith("/message/");

    return (
      <div className="app">
        <QueryClientProvider client={queryClient}>
          <Navbar />
          <Outlet />
          {!isMessengerPage && <Footer />}
        </QueryClientProvider>
      </div>
    );
  };

  const router = createBrowserRouter([
    {
      path: "/",
      element: <Layout />,
      children: [
        {
          path: "/",
          element: <Home />,
        },
        {
          path: "/gigs",
          element: <Gigs />,
        },
        {
          path: "/gig/:id",
          element: <Gig />,
        },
        {
          path: "/orders",
          element: <OrdersRedirect />,
        },
        {
          path: "/mygigs",
          element: (
            <RequireAuth>
              <MyGigs />
            </RequireAuth>
          ),
        },
        {
          path: "/add",
          element: (
            <RequireAuth>
              <Add />
            </RequireAuth>
          ),
        },
        {
          path: "/message/:id",
          element: (
            <RequireAuth>
              <Message />
            </RequireAuth>
          ),
        },
        {
          path: "/messages",
          element: (
            <RequireAuth>
              <Message />
            </RequireAuth>
          ),
        },
        {
          path: "/login",
          element: <Login />,
        },
        {
          path: "/register",
          element: <Register />,
        },
        {
          path: "/pay/:id",
          element: (
            <RequireAuth>
              <Pay />
            </RequireAuth>
          ),
        },
        {
          path: "/paymentsuccess/:tranId",
          element: <Paymentsuccess />,
        },
        {
          path: "/profile/:id",
          element: <Profile />,
        },
        {
          path: "/profile/edit/:id",
          element: (
            <RequireAuth>
              <EditProfile />
            </RequireAuth>
          ),
        },
        {
          path: "/favourites",
          element: (
            <RequireAuth>
              <Favourites />
            </RequireAuth>
          ),
        },
      ],
    },
  ]);

  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <div>
        <RouterProvider router={router} />
      </div>
    </GoogleOAuthProvider>
  );
};

export default App;
