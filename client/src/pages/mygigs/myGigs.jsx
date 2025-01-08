import React from "react";
import "./myGigs.scss";
import { Link } from "react-router-dom";
import getCurrentUser from "../utils/getCurrentUser";
import newRequst from "../utils/newRequst";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const myGigs = () => {
  const currentUser = getCurrentUser();

  const { isLoading, error, data, refetch } = useQuery({
    queryKey: ["mygigs"],
    queryFn: () =>
      newRequst.get(`/gigs?userId=${currentUser.id}`).then((res) => {
        return res.data;
      }),
  });

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (id) => {
      return newRequst.delete(`/gigs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["mygigs"]);
    },
  });

  const handleDelete = (id) =>
  {
    mutation.mutate(id);
  }

  return (
    <div className="myGigs">
      {isLoading ? (
        "Loading.."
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
            <tr>
              <th>Image</th>
              <th>Title</th>
              <th>Price</th>
              <th>Order</th>
              <th>Action</th>
            </tr>

            {data.map((gig) => (
              <tr key={gig._id}>
                <td>
                  <img
                    className="image"
                    src={data.cover || "https://images.pexels.com/photos/270408/pexels-photo-270408.jpeg?auto=compress&cs=tinysrgb&w=1600"}
                    alt=""
                  />
                </td>
                <td>{gig.title}</td>
                <td>{gig.price}</td>
                <td>{gig.sales}</td>
                <td>
                  <img
                    className="delete"
                    src="././img/delete.png"
                    alt=""
                    onClick={() => handleDelete(gig._id)}
                  />
                </td>
              </tr>
            ))}
          </table>
        </div>
      )}
    </div>
  );
};

export default myGigs;
