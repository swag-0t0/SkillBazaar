import { Link } from "react-router-dom";
import "./SimilarGigs.scss";
import { useQuery } from "@tanstack/react-query";
import newRequst from "../../pages/utils/newRequst";
import LoadingSpinner from "../loadingspinner/LoadingSpinner";

const SimilarGigs = ({ category, currentGigId }) => {
  const { isLoading, error, data: similarGigs } = useQuery({
    queryKey: ["similarGigs", category, currentGigId],
    queryFn: () =>
      newRequst
        .get(`/gigs/similar/${category}/${currentGigId}`)
        .then((res) => res.data),
  });

  if (isLoading)
    return (
      <div className="similar-gigs">
        <LoadingSpinner />
      </div>
    );
  if (error) return null;
  if (!similarGigs?.length) return null;

  return (
    <div className="similar-gigs">
      <h2>Similar Gigs</h2>
      <div className="gig-cards">
        {similarGigs.map((gig) => (
          <Link to={`/gig/${gig._id}`} className="gig-card" key={gig._id}>
            <div className="gig-card-thumb">
              <img
                src={gig.cover || "/img/cover-image.jpg"}
                alt={gig.title}
              />
            </div>
            <div className="info">
              <h3>{gig.title}</h3>
              <div className="price">Starting at &#x09F3;{gig.price}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default SimilarGigs;
