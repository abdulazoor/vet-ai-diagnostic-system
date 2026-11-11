import React from "react";

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-brand">
          <div className="brand-icon">🐾</div>
          <h1>Veterinary Diagnostic Support System</h1>
          <p>
            AI-powered diagnostic support using image analysis and symptom data.
          </p>
        </div>

        <div className="auth-card">
          <div className="auth-header">
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;