import React from "react";
import Navbar from "./components/navbar/Navbar.jsx";
import Footer from "./components/footer/Footer.jsx";
import Home from "./pages/home/Home";
import Gigs from "./pages/gigs/Gigs";
import Gig from "./pages/gig/Gig";
import Add from "./pages/add/Add";
import Orders from "./pages/orders/Orders";
import Messages from "./pages/messages/Messages";
import Message from "./pages/message/Message";
import MyGigs from "./pages/mygigs/myGigs";
import Login from "./pages/login/Login.jsx";
import Register from "./pages/register/Register.jsx";
import Pay from "./pages/pay/pay.jsx";
import Paymentsuccess from "./pages/pay/success/Success.jsx";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { GoogleOAuthProvider } from '@react-oauth/google';

import "./App.scss";

import { createBrowserRouter, Outlet, RouterProvider } from "react-router-dom";

const App = () => {
  const queryClient = new QueryClient();

  const Layout = () => {
    return (
      <div className="app">
        <QueryClientProvider client={queryClient}>
          <Navbar />
          <Outlet />
          <Footer />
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
          element: <Orders />,
        },
        {
          path: "/mygigs",
          element: <MyGigs />,
        },
        {
          path: "/add",
          element: <Add />,
        },
        {
          path: "/message/:id",
          element: <Message />,
        },
        {
          path: "/messages",
          element: <Messages />,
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
          element: <Pay />,
        },
        { path: "/paymentsuccess/:tranId", 
          element: <Paymentsuccess /> 
        },
      ],
    },
  ]);

  //client id directly used instead of using env variable 
  return (
    <GoogleOAuthProvider clientId="668702441295-j1t2g985f9edoofgr79hn4iiqdq8hsh3.apps.googleusercontent.com">   
      <div>
        <RouterProvider router={router} />
      </div>
    </GoogleOAuthProvider>
  );
};

export default App;
