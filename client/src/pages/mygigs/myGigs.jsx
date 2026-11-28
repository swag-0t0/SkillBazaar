import React, { useState } from "react";
import "./myGigs.scss";
import { Link, useNavigate } from "react-router-dom";
import getCurrentUser from "../utils/getCurrentUser.js";
import newRequst from "../utils/newRequst.js";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner.jsx";

const MyGigs = () => {
  const currentUser = getCurrentUser();
  const navigate = useNavigate();
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const { isLoading, error, data } = useQuery({
    queryKey: ["mygigs", currentUser?._id],
    queryFn: () =>
      newRequst.get(`/gigs?userId=${currentUser._id}`).then((res) => res.data),
    enabled: !!currentUser?._id,
  });

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (id) => newRequst.delete(`/gigs/${id}`),
    onSuccess: () => {
      setConfirmDeleteId(null);
      queryClient.invalidateQueries(["mygigs", currentUser?._id]);
      queryClient.invalidateQueries(["profile", currentUser?._id]);
    },
    onError: (err) => {
      console.error("Delete failed", err);
    },
  });

  const handleRequestDelete = (e, id) => {
    e.stopPropagation();
    setConfirmDeleteId(id);
  };

  const handleConfirmDelete = (e, id) => {
    e.stopPropagation();
    mutation.mutate(id);
  };

  const handleCancelDelete = (e) => {
    e.stopPropagation();
    setConfirmDeleteId(null);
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
            <p className="subtitle">Manage your published services and confirmed orders</p>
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
                  <th>Confirmed Orders</th>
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
                      {confirmDeleteId === gig._id ? (
                        <div
                          className="confirm-delete-actions"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className="confirm-yes-btn"
                            onClick={(e) => handleConfirmDelete(e, gig._id)}
                            disabled={mutation.isPending}
                          >
                            {mutation.isPending ? "..." : "Delete"}
                          </button>
                          <button
                            type="button"
                            className="confirm-no-btn"
                            onClick={handleCancelDelete}
                            disabled={mutation.isPending}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="delete-btn"
                          onClick={(e) => handleRequestDelete(e, gig._id)}
                          title="Delete Gig"
                        >
                          <img className="delete" src="/img/delete.png" alt="Delete" />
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
    </div>
  );
};

export default MyGigs;
