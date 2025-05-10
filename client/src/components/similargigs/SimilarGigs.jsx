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

    if (isLoading) return <div className="loading"><LoadingSpinner/></div>;
    if (error) return "Error loading similar gigs";

    return (
        <div className="similar-gigs">
            <h2>Similar Gigs</h2>
            <div className="gig-cards">
                {similarGigs?.map((gig) => (
                    <Link to={`/gig/${gig._id}`} className="gig-card" key={gig._id}>
                        <img 
                            src={gig.cover || "../img/no-image.png"} 
                            alt={gig.title}
                        />
                        <div className="info">
                            <h3>{gig.title}</h3>
                            <div className="price">Starting at ৳{gig.price}</div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default SimilarGigs;