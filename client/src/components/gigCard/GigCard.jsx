import React from "react";
import "./GigCard.scss";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../../pages/utils/newRequst";

const GigCard = ({ item }) => {
  const { isPending, error, data } = useQuery({
    queryKey: ["gigUser", item.userId],
    queryFn: () =>
      newRequst.get(`/users/${item.userId}`).then((res) => {
        //Vaai ekhane user er jaygay users er jonno eto kahini korchii
        return res.data;
      }),
    enabled: !!item.userId,
  });

  return (
    <Link to={`/gig/${item._id}`} className="link">
      <div className="gigCard">
        <div className="image-container">
          <img src={item.cover} alt="" />
        </div>

        <div className="info">
          {isPending ? (
            "Loading.."
          ) : error ? (
            "Something Went Wrong"
          ) : (
            <>
              <div className="user">
                <img src={data.img || "../img/person.jpg"} alt="" />
                <span>{data.username}</span>
              </div>
              <div className="star">
                <span>&#9733;</span>
                <span>
                  {item.starNumber > 0
                    ? Math.round(item.totalStars / item.starNumber)
                    : "Not Starred yet"}
                </span>
              </div>
            </>
          )}
          <p className="category">{item.shortTitle}</p>
        </div>

        <div className="details">
          <span className="heart">&#x2764;</span>
          <div className="price">
            <span>starting at</span>
            <h2>&#x09F3;{item.price}</h2>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default GigCard;
