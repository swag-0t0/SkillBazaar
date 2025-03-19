import React from "react";
import Review from "../review/Review.jsx";
import "./Reviews.scss";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import newRequst from "../../pages/utils/newRequst.js"; //Import krchilam na jonno review show kortechilo na

const Reviews = ({ gigId }) => {
  const queryClient = useQueryClient();

  // Add gig query
  const { data: gigData } = useQuery({
    queryKey: ["gig", gigId],
    queryFn: () =>
      newRequst.get(`/gigs/single/${gigId}`).then((res) => res.data),
  });

  const {
    isLoading,
    error,
    data: reviews,
  } = useQuery({
    queryKey: ["reviews"],
    queryFn: () => newRequst.get(`/reviews/${gigId}`).then((res) => res.data),
  });

  const mutation = useMutation({
    mutationFn: (review) => {
      return newRequst.post("/reviews", review);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["reviews"]);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const desc = e.target[0].value;
    const star = e.target[1].value;
    mutation.mutate({ gigId, desc, star });
  };

  return (
    <div className="reviews">
      <h2>Reviews</h2>
      <div className="add">
        <h3>Add a review here:</h3>
        <form action="" onSubmit={handleSubmit}>
          <input type="text" placeholder="Write your opinion" />
          <div className="controls">
            <select name="" id="">
              <option value={1}>1</option>
              <option value={2}>2</option>
              <option value={3}>3</option>
              <option value={4}>4</option>
              <option value={5}>5</option>
            </select>
            <button>Submit</button>
          </div>
        </form>
      </div>

      {isLoading
        ? "Loading.."
        : error
        ? "Something Went Wrong"
        : reviews.map((review) => (
            <Review
              key={review._id}
              review={review}
              gigData={gigData} // Pass gig data to Review component
            />
          ))}
    </div>
  );
};

export default Reviews;
