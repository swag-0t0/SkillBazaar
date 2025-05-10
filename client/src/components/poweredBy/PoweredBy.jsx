import React from "react";
import "./poweredBy.scss";

const PoweredBy = () => {
  return (
    <div className="poweredBy">
      <span className="title">Powered By: </span>
      <div className="ticker-wrap">
        <div className="ticker">
          <img src="../../../img/BKash.png" alt="bkash" />
          <img src="../../../img/sslcommerz.png" alt="ssl" />
          <img src="../../../img/Nagad.png" alt="nagad" />
        </div>
        <div className="ticker">
          <img src="../../../img/BKash.png" alt="bkash" />
          <img src="../../../img/sslcommerz.png" alt="ssl" />
          <img src="../../../img/Nagad.png" alt="nagad" />
        </div>
      </div>
    </div>
  );
};

export default PoweredBy;
