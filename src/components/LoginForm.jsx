
import React, { useState } from "react";

const LoginForm = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ORIGINAL FUNCTIONALITY — UNCHANGED
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const email = formData.email.trim();
    const password = formData.password;

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/auth/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        const detail = data?.detail;
        const message =
          typeof detail === "string"
            ? detail
            : "Unable to sign in. Check your email and password.";
        throw new Error(message);
      }

      if (!data?.access || !data?.refresh || !data?.user?.id) {
        throw new Error("Unexpected login response. Please try again.");
      }

      // Development-only session storage. For production, consider
      // a secure HttpOnly cookie-based authentication design.
      sessionStorage.setItem("access_token", data.access);
      sessionStorage.setItem("refresh_token", data.refresh);

      // App.jsx expects the authenticated profile, not form credentials.
      onLogin(data.user);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not connect to the server. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="lf-premium-form" onSubmit={handleSubmit}>
      <style>{`
        /* ==========================================
           PREMIUM LOGIN FORM
           Scoped CSS — No extra dependencies
        ========================================== */

        .lf-premium-form {
          --lf-green: #27876b;
          --lf-dark: #223e34;
          --lf-muted: #849489;

          display: flex;
          flex-direction: column;
          width: 100%;
          min-width: 0;
          max-width: 510px;
          margin: 0 auto;
          color: var(--lf-dark);
          font-family: "Nunito", "DM Sans", system-ui, sans-serif;
          animation: lfEnter .65s ease both;
        }

        .lf-premium-form *,
        .lf-premium-form *::before,
        .lf-premium-form *::after {
          box-sizing: border-box;
        }

        .lf-premium-form input,
        .lf-premium-form button {
          font: inherit;
        }

        /* ==========================================
           FORM GROUPS
        ========================================== */

        .lf-group {
          display: flex;
          flex-direction: column;
          gap: 9px;
          min-width: 0;
          margin-bottom: 22px;
        }

        .lf-label {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          color: #355747;
          font-size: 13px;
          font-weight: 900;
          letter-spacing: .1px;
        }

        .lf-required {
          color: #dc8279;
          margin-left: 3px;
        }

        .lf-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
          min-width: 0;
        }

        .lf-icon {
          position: absolute;
          z-index: 2;
          left: 16px;
          display: grid;
          place-items: center;
          width: 24px;
          height: 24px;
          color: #78a28c;
          pointer-events: none;
          transition:
            transform .25s ease,
            color .25s ease;
        }

        .lf-icon svg {
          width: 20px;
          height: 20px;
          fill: none;
          stroke: currentColor;
          stroke-width: 1.8;
          stroke-linecap: round;
          stroke-linejoin: round;
        }

        .lf-input-wrap:focus-within .lf-icon {
          color: #27876b;
          transform: scale(1.1);
        }

        .lf-input {
          display: block;
          width: 100%;
          min-width: 0;
          height: 56px;
          padding: 14px 16px 14px 50px;
          border: 1.5px solid #e0ebe3;
          border-radius: 15px;
          background: #f9fcf9;
          color: #294939;
          font-size: 14px;
          font-weight: 700;
          outline: none;
          transition:
            border-color .25s ease,
            background .25s ease,
            box-shadow .25s ease;
        }

        .lf-input::placeholder {
          color: #a2b0a6;
          font-weight: 500;
        }

        .lf-input:hover {
          border-color: #bfdcca;
          background: #fff;
        }

        .lf-input:focus {
          border-color: #47a887;
          background: #fff;
          box-shadow: 0 0 0 4px rgba(71,168,135,.11);
        }

        /* ==========================================
           PASSWORD VISIBILITY BUTTON
        ========================================== */

        .lf-password-input {
          padding-right: 55px;
        }

        .lf-eye-button {
          position: absolute;
          z-index: 3;
          right: 8px;
          top: 50%;
          transform: translateY(-50%);
          display: grid;
          place-items: center;
          width: 40px;
          height: 40px;
          padding: 0;
          border: 0;
          border-radius: 11px;
          background: transparent;
          color: #829b8b;
          cursor: pointer;
          transition:
            background .2s ease,
            color .2s ease;
        }

        .lf-eye-button:hover {
          background: #eaf6ee;
          color: #27876b;
        }

        .lf-eye-button svg {
          width: 20px;
          height: 20px;
          fill: none;
          stroke: currentColor;
          stroke-width: 1.8;
          stroke-linecap: round;
          stroke-linejoin: round;
        }

        .lf-eye-button:focus-visible {
          outline: 3px solid #9ad6b6;
          outline-offset: 1px;
        }

        /* ==========================================
           WELCOME MESSAGE
        ========================================== */

        .lf-welcome {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 27px;
          padding: 14px 16px;
          border: 1px solid #deece2;
          border-radius: 16px;
          background: linear-gradient(
            110deg,
            #eff9f1,
            #f8fcf7
          );
        }

        .lf-welcome-icon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 42px;
          height: 42px;
          border-radius: 13px;
          background: #e0f3e6;
          font-size: 23px;
          animation: lfFloat 4s ease-in-out infinite;
        }

        .lf-welcome-copy strong {
          display: block;
          margin-bottom: 3px;
          color: #2d6953;
          font-size: 13px;
          font-weight: 900;
        }

        .lf-welcome-copy span {
          display: block;
          color: #7b9383;
          font-size: 11px;
          line-height: 1.5;
        }

        /* ==========================================
           ERROR MESSAGE
        ========================================== */

        .lf-error {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 2px 0 18px;
          padding: 14px 15px;
          border: 1px solid #f3d8d3;
          border-radius: 13px;
          background: #fff2ef;
          color: #c15c51;
          font-size: 12px;
          font-weight: 800;
          line-height: 1.5;
          animation: lfShake .35s ease;
        }

        .lf-error-icon {
          flex-shrink: 0;
          font-size: 18px;
        }

        /* ==========================================
           SIGN IN BUTTON
        ========================================== */

        .lf-submit {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          min-height: 56px;
          margin-top: 7px;
          padding: 14px 20px;
          overflow: hidden;
          border: 1px solid #27876b;
          border-radius: 15px;
          background: linear-gradient(
            135deg,
            #329a7b,
            #237b61
          );
          color: #fff;
          font-size: 14px;
          font-weight: 900;
          cursor: pointer;
          box-shadow: 0 9px 22px rgba(39,135,107,.2);
          transition:
            transform .25s ease,
            box-shadow .25s ease,
            background .25s ease;
        }

        .lf-submit:disabled {
          opacity: .7;
          cursor: wait;
          transform: none;
        }

        .lf-submit::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(
            110deg,
            transparent 25%,
            rgba(255,255,255,.18) 50%,
            transparent 75%
          );
          transform: translateX(-130%);
          transition: transform .65s ease;
          pointer-events: none;
        }

        .lf-submit:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 28px rgba(39,135,107,.27);
        }

        .lf-submit:hover::before {
          transform: translateX(130%);
        }

        .lf-submit:active {
          transform: translateY(0);
        }

        .lf-submit:focus-visible {
          outline: 3px solid #9ad6b6;
          outline-offset: 3px;
        }

        .lf-submit-arrow {
          font-size: 19px;
          transition: transform .25s ease;
        }

        .lf-submit:hover .lf-submit-arrow {
          transform: translateX(4px);
        }

        /* ==========================================
           FOOTER NOTE
        ========================================== */

        .lf-footer-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          margin-top: 20px;
          color: #9ba89e;
          font-size: 11px;
          font-weight: 700;
          text-align: center;
        }

        /* ==========================================
           ANIMATIONS
        ========================================== */

        @keyframes lfEnter {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes lfFloat {
          0%,100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-7px);
          }
        }

        @keyframes lfShake {
          0%,100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }

        /* ==========================================
           MOBILE
        ========================================== */

        @media (max-width: 600px) {
          .lf-premium-form {
            max-width: 100%;
          }

          .lf-group {
            margin-bottom: 19px;
          }

          .lf-input {
            height: 53px;
            font-size: 14px;
          }

          .lf-submit {
            min-height: 54px;
          }

          .lf-welcome {
            margin-bottom: 24px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .lf-premium-form,
          .lf-premium-form *,
          .lf-premium-form *::before,
          .lf-premium-form *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* WELCOME BANNER */}
      <div className="lf-welcome">
        <div
          className="lf-welcome-icon"
          aria-hidden="true"
        >
          🐾
        </div>

        <div className="lf-welcome-copy">
          <strong>Welcome back!</strong>
          <span>
            Your pet's health journey continues here.
          </span>
        </div>
      </div>

      {/* EMAIL */}
      <div className="lf-group">
        <label className="lf-label" htmlFor="email">
          <span>
            Email Address
            <span className="lf-required">*</span>
          </span>
        </label>

        <div className="lf-input-wrap">
          <span className="lf-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="3" y="5" width="18" height="14" rx="3" />
              <path d="m4 7 8 6 8-6" />
            </svg>
          </span>

          <input
            className="lf-input"
            id="email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email address"
            autoComplete="email"
          />
        </div>
      </div>

      {/* PASSWORD */}
      <div className="lf-group">
        <label className="lf-label" htmlFor="password">
          <span>
            Password
            <span className="lf-required">*</span>
          </span>
        </label>

        <div className="lf-input-wrap">
          <span className="lf-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="5" y="10" width="14" height="11" rx="3" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>
          </span>

          <input
            className="lf-input lf-password-input"
            id="password"
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            autoComplete="current-password"
          />

          <button
            type="button"
            className="lf-eye-button"
            onClick={() =>
              setShowPassword((previous) => !previous)
            }
            aria-label={
              showPassword ? "Hide password" : "Show password"
            }
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <svg viewBox="0 0 24 24">
                <path d="M3 3l18 18" />
                <path d="M10.6 5.2A10.5 10.5 0 0 1 12 5c5.5 0 9.5 7 9.5 7a15 15 0 0 1-3 3.6" />
                <path d="M6.1 6.1C3.8 7.6 2.5 12 2.5 12s4 7 9.5 7a9 9 0 0 0 4.3-1" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24">
                <path d="M2.5 12S6.5 5 12 5s9.5 7 9.5 7-4 7-9.5 7-9.5-7-9.5-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* VALIDATION ERROR */}
      {error && (
        <div className="lf-error" role="alert">
          <span className="lf-error-icon" aria-hidden="true">
            ⚠️
          </span>
          {error}
        </div>
      )}

      {/* SIGN IN BUTTON */}
      <button type="submit" className="lf-submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        <span aria-hidden="true">🐾</span>
        {isSubmitting ? "Signing In..." : "Sign In"}
        <span className="lf-submit-arrow" aria-hidden="true">
          →
        </span>
      </button>

      <div className="lf-footer-note">
        <span aria-hidden="true">💚</span>
        Caring for every paw, every day
      </div>
    </form>
  );
};

export default LoginForm;
