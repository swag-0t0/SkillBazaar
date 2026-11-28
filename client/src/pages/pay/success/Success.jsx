import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { CheckCircle, Download } from "@mui/icons-material";
import "./Success.scss";

const Success = () => {
  const navigate = useNavigate();
  const { tranId } = useParams();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const gigId = params.get("gigId");
  const receiptUrl = params.get("receipt");
  const [isDownloading, setIsDownloading] = useState(false);
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  const ordersPath = currentUser?._id
    ? `/profile/${currentUser._id}?tab=orders`
    : "/login";

  useEffect(() => {}, [receiptUrl]);

  const handleDownloadReceipt = async () => {
    if (receiptUrl) {
      try {
        setIsDownloading(true);
        const response = await fetch(receiptUrl);
        const blob = await response.blob();

        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = `SB_Receipt_${tranId}.pdf`;

        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);
      } catch (err) {
        console.error("Error downloading receipt:", err);
      } finally {
        setIsDownloading(false);
      }
    } else {
      console.error("Receipt URL is missing");
    }
  };

  return (
    <div className="success-container">
      <div className="success-card">
        <div className="success-icon">
          <CheckCircle className="icon" />
        </div>
        <h1>Payment Successful!</h1>
        <p className="tran-id">
          Transaction ID: <span>{tranId}</span>
        </p>

        {receiptUrl && (
          <button
            className="download-btn"
            onClick={handleDownloadReceipt}
            disabled={isDownloading}
          >
            <Download fontSize="small" />
            <span>{isDownloading ? "Downloading..." : "Download Receipt"}</span>
          </button>
        )}

        <div className="button-group">
          <button className="primary-btn" onClick={() => navigate(ordersPath)}>
            View Orders
          </button>
          <button
            className="secondary-btn"
            onClick={() => navigate(`/gig/${gigId}`)}
          >
            Return to Gig
          </button>
        </div>
      </div>
    </div>
  );
};

export default Success;
