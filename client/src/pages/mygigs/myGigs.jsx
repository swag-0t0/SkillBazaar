import React from "react";
import "./myGigs.scss";
import { Link, useNavigate } from "react-router-dom";
import getCurrentUser from "../utils/getCurrentUser.js";
import newRequst from "../utils/newRequst.js";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner.jsx";

const MyGigs = () => {
  const currentUser = getCurrentUser();
  const navigate = useNavigate();

  const { isLoading, error, data } = useQuery({
    queryKey: ["mygigs"],
    queryFn: () =>
      newRequst.get(`/gigs?userId=${currentUser._id}`).then((res) => res.data),
  });

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (id) => newRequst.delete(`/gigs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(["mygigs"]);
    },
    onError: (err) => {
      console.error("Delete failed", err);
    },
  });

  const handleDelete = (e, id) => {
    e.stopPropagation();
    mutation.mutate(id);
  };

  const handleRowClick = (id) => {
    navigate(`/gig/${id}`);
  };

  return (
    <div className="myGigs">
      <div className="container">
        <div className="title">
          <div>
            <h1>My Gigs</h1>
            <p className="subtitle">Manage your published services and track sales</p>
          </div>
          <Link to="/add" className="link">
            <button type="button">Add New Gig</button>
          </Link>
        </div>

        {isLoading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="mygigs-state error">Something went wrong loading your gigs.</div>
        ) : !data?.length ? (
          <div className="mygigs-state empty">
            You haven&apos;t published any gigs yet. Click &quot;Add New Gig&quot; to get started.
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Price</th>
                  <th>Sales</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.map((gig) => (
                  <tr
                    key={gig._id}
                    onClick={() => handleRowClick(gig._id)}
                    style={{ cursor: "pointer" }}
                  >
                    <td>
                      <img
                        className="image"
                        src={
                          gig.cover ||
                          "https://images.pexels.com/photos/270408/pexels-photo-270408.jpeg?auto=compress&cs=tinysrgb&w=1600"
                        }
                        alt="Gig Cover"
                      />
                    </td>
                    <td className="gig-title">{gig.title}</td>
                    <td className="gig-price">&#x09F3;{gig.price}</td>
                    <td>
                      <span className="sales-badge">{gig.sales}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={(e) => handleDelete(e, gig._id)}
                        title="Delete Gig"
                      >
                        <img className="delete" src="/img/delete.png" alt="Delete" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyGigs;
