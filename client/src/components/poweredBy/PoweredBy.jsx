import React from "react";
import "./PoweredBy.scss";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";

const PoweredBy = () => {
  return (
    <div className="poweredBy">
      <div className="poweredBy-inner">
        <div className="trust-highlights">
          <div className="trust-item">
            <ShieldOutlinedIcon className="trust-icon" fontSize="small" />
            <span>Protected Checkout</span>
          </div>
          <div className="trust-item">
            <ReceiptLongOutlinedIcon className="trust-icon" fontSize="small" />
            <span>Instant PDF Paycheques</span>
          </div>
          <div className="trust-item">
            <SupportAgentOutlinedIcon className="trust-icon" fontSize="small" />
            <span>Direct Seller Messaging</span>
          </div>
        </div>

        <div className="partners-group">
          <span className="title">Powered by</span>
          <div className="partner-logos">
            <div className="logo-pill">
              <img src="/img/BKash.png" alt="bKash" />
            </div>
            <div className="logo-pill">
              <img src="/img/sslcommerz.png" alt="SSLCommerz" />
            </div>
            <div className="logo-pill">
              <img src="/img/Nagad.png" alt="Nagad" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PoweredBy;
