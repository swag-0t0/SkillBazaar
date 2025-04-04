import { Link } from "react-router-dom";

// Make sure to add the Link around usernames like:
<Link to={`/profile/${data?._id}`} className="username-link">
  <span>{data?.username}</span>
</Link>

// And also for owner usernames:
<Link to={`/profile/${ownerData?._id}`} className="username-link">
  <span className="owner-name">{ownerData?.username}</span>
</Link> 