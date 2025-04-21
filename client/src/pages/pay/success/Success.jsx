import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { CheckCircle, Download } from "@mui/icons-material";
import "./Success.scss";
import LoadingSpinner from "../../../components/loadingspinner/LoadingSpinner";

const Success = () => {
  const navigate = useNavigate();
  const { tranId } = useParams();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const gigId = params.get("gigId");
  const receiptUrl = params.get("receipt");
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    //console.log("Receipt URL:", receiptUrl); // Debug log
  }, [receiptUrl]);

  const handleDownloadReceipt = async () => {
    if (receiptUrl) {
      try {
        setIsDownloading(true);
        const response = await fetch(receiptUrl);
        const blob = await response.blob();
        
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = `SB_Receipt_${tranId}.pdf`;
        
        document.body.appendChild(link);
        link.click();
        
        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);
      } catch (error) {
        console.error("Error downloading receipt:", error);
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
        <p>Transaction ID: {tranId}</p>

        {receiptUrl && (
          <button 
            className="download-btn" 
            onClick={handleDownloadReceipt}
            disabled={isDownloading}
          >
            <Download /> 
            {isDownloading ? 'Downloading...' : 'Download Receipt'}
          </button>
        )}

        <div className="button-group">
          <button onClick={() => navigate("/orders")}>View Orders</button>
          <button onClick={() => navigate(`/gig/${gigId}`)}>
            Return to Gig
          </button>
        </div>
      </div>
    </div>
  );
};

export default Success;
