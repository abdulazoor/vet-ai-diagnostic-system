import React from "react";
import { useNavigate } from "react-router-dom";

const Unauthorized = () => {
  const navigate = useNavigate();

  const handleBackToDashboard = () => {
    navigate("/dashboard");
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="page-container unauthorized-page">
      <div className="page-content">

        <div className="unauthorized-card">

          <div className="unauthorized-icon">
            🔐
          </div>

          <span className="page-label">
            Access Control
          </span>

          <h1>
            Access Restricted
          </h1>

          <p>
            You do not have permission to access
            this section of the veterinary diagnostic
            system.
          </p>

          <p className="unauthorized-secondary-text">
            Please return to your dashboard or
            contact an authorised veterinary
            professional if you believe you should
            have access to this information.
          </p>

          <div className="unauthorized-actions">

            <button
              type="button"
              className="auth-button"
              onClick={handleBackToDashboard}
            >
              Go to Dashboard
            </button>

            <button
              type="button"
              className="secondary-button"
              onClick={handleGoBack}
            >
              Go Back
            </button>

          </div>

        </div>

      </div>
    </div>
  );
};

export default Unauthorized;

