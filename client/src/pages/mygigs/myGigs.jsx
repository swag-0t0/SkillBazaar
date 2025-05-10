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
 // console.log("Current User:", currentUser);

  const { isLoading, error, data} = useQuery({
    queryKey: ["mygigs"],
    queryFn: () =>
      newRequst.get(`/gigs?userId=${currentUser._id}`).then((res) => {
       // console.log("Response:", res);
        return res.data;
      }),
  });
  //console.log(data)

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (id) => {
     // console.log(`Deleting gig at endpoint: /gigs/${id}`);
      return newRequst.delete(`/gigs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["mygigs"]);
    },
    onError: (error) => { console.error("Delete failed", error); },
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
      {isLoading ? (
        <LoadingSpinner />
      ) : error ? (
        "Something Went Wrong"
      ) : (
        <div className="container">
          <div className="title">
            <h1>Gigs</h1>
            <Link to="/add">
              <button>Add New Gig</button>
            </Link>
          </div>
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
                <tr key={gig._id} onClick={() => handleRowClick(gig._id)} style={{ cursor: 'pointer' }}>
                  <td>
                    <img
                      className="image"
                      src={gig.cover || "https://images.pexels.com/photos/270408/pexels-photo-270408.jpeg?auto=compress&cs=tinysrgb&w=1600"}
                      alt="Gig Cover"
                    />
                  </td>
                  <td>{gig.title}</td>
                  <td>{gig.price}</td>
                  <td>{gig.sales}</td>
                  <td>
                    <img
                      className="delete"
                      src="././img/delete.png"
                      alt="Delete"
                      onClick={(e) => handleDelete(e, gig._id)}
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

export default MyGigs;
