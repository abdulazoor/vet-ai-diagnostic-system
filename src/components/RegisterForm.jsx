
import React, { useState } from "react";

const RegisterForm = ({ onRegister }) => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "pet_owner",
  });

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ORIGINAL FORM FUNCTIONALITY
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setError("");

    const fullName = formData.fullName.trim();
    const email = formData.email.trim().toLowerCase();

    if (!fullName || !email || !formData.password || !formData.confirmPassword) {
      setError("Please complete all required fields.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const nameParts = fullName.split(/\\s+/);
    const firstName = nameParts.shift() || "";
    const lastName = nameParts.join(" ");
    // Username is an internal unique identifier; users sign in with email.
    const prefix = email.split("@")[0].replace(/[^a-z0-9_]/g, "_").slice(0, 40) || "user";
    const username = `${prefix}_${crypto.randomUUID().slice(0, 8)}`;

    setIsSubmitting(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/api/auth/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          email,
          first_name: firstName,
          last_name: lastName,
          phone_number: "",
          role: formData.role,
          password: formData.password,
          password_confirm: formData.confirmPassword,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        const messages = Object.entries(data)
          .map(([field, value]) => `${field}: ${Array.isArray(value) ? value.join(", ") : String(value)}`)
          .join(" | ");
        throw new Error(messages || "Registration failed. Please try again.");
      }

      // Navigate only after Django confirms that the account was created.
      window.alert("Account created successfully! Please sign in.");
      onRegister?.(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to connect to the server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // VISUAL PASSWORD GUIDANCE ONLY
  const password = formData.password;
  const passwordChecks = [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];

  const strength = passwordChecks.filter(Boolean).length;

  const strengthLabel =
    !password
      ? "Enter a password"
      : strength <= 1
      ? "Weak"
      : strength === 2
      ? "Fair"
      : strength === 3
      ? "Good"
      : "Strong";

  const strengthColor =
    strength <= 1
      ? "#e9867d"
      : strength === 2
      ? "#e8b35d"
      : strength === 3
      ? "#66b59a"
      : "#2a9875";

  return (
    <form
      className="rf-premium-form"
      onSubmit={handleSubmit}
      noValidate={false}
    >
      <style>{`
        /* ==========================================
           PREMIUM REGISTER FORM
           Scoped styling / No external packages
        ========================================== */

        .rf-premium-form {
          --rf-green: #27876b;
          --rf-dark: #223e34;
          --rf-muted: #849489;

          display: flex;
          flex-direction: column;
          width: 100%;
          min-width: 0;
          max-width: 510px;
          margin: 0 auto;
          color: var(--rf-dark);
          font-family: "Nunito", "DM Sans", system-ui, sans-serif;
          animation: rfEnter .65s ease both;
        }

        .rf-premium-form *,
        .rf-premium-form *::before,
        .rf-premium-form *::after {
          box-sizing: border-box;
        }

        .rf-premium-form input,
        .rf-premium-form select,
        .rf-premium-form button {
          font: inherit;
        }

        /* ==========================================
           FORM GROUPS
        ========================================== */

        .rf-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
          margin-bottom: 18px;
        }

        .rf-label {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          color: #355747;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: .1px;
        }

        .rf-required {
          color: #dc8279;
          margin-left: 3px;
        }

        .rf-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
          min-width: 0;
        }

        .rf-icon {
          position: absolute;
          z-index: 2;
          left: 15px;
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

        .rf-icon svg {
          width: 19px;
          height: 19px;
          fill: none;
          stroke: currentColor;
          stroke-width: 1.8;
          stroke-linecap: round;
          stroke-linejoin: round;
        }

        .rf-input-wrap:focus-within .rf-icon {
          color: #27876b;
          transform: scale(1.1);
        }

        .rf-input,
        .rf-select {
          display: block;
          width: 100%;
          min-width: 0;
          height: 53px;
          padding: 13px 15px 13px 48px;
          border: 1.5px solid #e0ebe3;
          border-radius: 14px;
          background: #f9fcf9;
          color: #294939;
          font-size: 13px;
          font-weight: 700;
          outline: none;
          transition:
            border-color .25s ease,
            background .25s ease,
            box-shadow .25s ease;
        }

        .rf-input::placeholder {
          color: #a2b0a6;
          font-weight: 500;
        }

        .rf-input:hover,
        .rf-select:hover {
          border-color: #bfdcca;
          background: #fff;
        }

        .rf-input:focus,
        .rf-select:focus {
          border-color: #47a887;
          background: #fff;
          box-shadow: 0 0 0 4px rgba(71,168,135,.11);
        }

        .rf-select {
          appearance: none;
          cursor: pointer;
          padding-right: 42px;
        }

        .rf-select-arrow {
          position: absolute;
          right: 16px;
          color: #729580;
          font-size: 17px;
          pointer-events: none;
        }

        /* ==========================================
           PASSWORD VISIBILITY BUTTON
        ========================================== */

        .rf-password-input {
          padding-right: 52px;
        }

        .rf-eye-button {
          position: absolute;
          z-index: 3;
          right: 7px;
          top: 50%;
          transform: translateY(-50%);
          display: grid;
          place-items: center;
          width: 39px;
          height: 39px;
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

        .rf-eye-button:hover {
          background: #eaf6ee;
          color: #27876b;
        }

        .rf-eye-button svg {
          width: 19px;
          height: 19px;
          fill: none;
          stroke: currentColor;
          stroke-width: 1.8;
          stroke-linecap: round;
          stroke-linejoin: round;
        }

        .rf-eye-button:focus-visible {
          outline: 3px solid #9ad6b6;
          outline-offset: 1px;
        }

        /* ==========================================
           PASSWORD STRENGTH
        ========================================== */

        .rf-strength {
          margin-top: 2px;
          animation: rfFadeIn .3s ease both;
        }

        .rf-strength-bars {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 6px;
          margin-bottom: 7px;
        }

        .rf-strength-bar {
          height: 5px;
          border-radius: 100px;
          background: #e8eee8;
          transition: background .3s ease;
        }

        .rf-strength-text {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          color: #9ba99e;
          font-size: 10px;
          font-weight: 800;
        }

        /* ==========================================
           ACCOUNT TYPE NOTE
        ========================================== */

        .rf-role-note {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin-top: 2px;
          color: #8b9d90;
          font-size: 10px;
          line-height: 1.6;
        }

        .rf-role-note-icon {
          flex-shrink: 0;
          font-size: 13px;
        }

        /* ==========================================
           VALIDATION ERROR
        ========================================== */

        .rf-error {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 3px 0 17px;
          padding: 13px 15px;
          border: 1px solid #f3d8d3;
          border-radius: 13px;
          background: #fff2ef;
          color: #c15c51;
          font-size: 12px;
          font-weight: 800;
          line-height: 1.5;
          animation: rfShake .35s ease;
        }

        .rf-error-icon {
          flex-shrink: 0;
          font-size: 17px;
        }

        /* ==========================================
           CREATE ACCOUNT BUTTON
        ========================================== */

        .rf-submit {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          min-height: 54px;
          margin-top: 6px;
          padding: 14px 20px;
          overflow: hidden;
          border: 1px solid #27876b;
          border-radius: 14px;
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

        .rf-submit::before {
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

        .rf-submit:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 28px rgba(39,135,107,.27);
        }

        .rf-submit:hover::before {
          transform: translateX(130%);
        }

        .rf-submit:active {
          transform: translateY(0);
        }

        .rf-submit:focus-visible {
          outline: 3px solid #9ad6b6;
          outline-offset: 3px;
        }

        .rf-submit-arrow {
          font-size: 19px;
          transition: transform .25s ease;
        }

        .rf-submit:hover .rf-submit-arrow {
          transform: translateX(4px);
        }

        /* ==========================================
           FOOTER NOTE
        ========================================== */

        .rf-footer-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          margin-top: 17px;
          color: #9ba89e;
          font-size: 11px;
          font-weight: 700;
          text-align: center;
        }

        /* ==========================================
           ANIMATIONS
        ========================================== */

        @keyframes rfEnter {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes rfFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes rfShake {
          0%,100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }

        /* ==========================================
           MOBILE
        ========================================== */

        @media (max-width: 600px) {
          .rf-premium-form {
            max-width: 100%;
          }

          .rf-group {
            margin-bottom: 16px;
          }

          .rf-input,
          .rf-select {
            height: 52px;
            font-size: 14px;
          }

          .rf-submit {
            min-height: 53px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .rf-premium-form,
          .rf-premium-form *,
          .rf-premium-form *::before,
          .rf-premium-form *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* FULL NAME */}
      <div className="rf-group">
        <label className="rf-label" htmlFor="fullName">
          <span>
            Full Name
            <span className="rf-required">*</span>
          </span>
        </label>

        <div className="rf-input-wrap">
          <span className="rf-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </svg>
          </span>

          <input
            className="rf-input"
            id="fullName"
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Enter your full name"
            autoComplete="name"
          />
        </div>
      </div>

      {/* EMAIL */}
      <div className="rf-group">
        <label className="rf-label" htmlFor="registerEmail">
          <span>
            Email Address
            <span className="rf-required">*</span>
          </span>
        </label>

        <div className="rf-input-wrap">
          <span className="rf-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="3" y="5" width="18" height="14" rx="3" />
              <path d="m4 7 8 6 8-6" />
            </svg>
          </span>

          <input
            className="rf-input"
            id="registerEmail"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email address"
            autoComplete="email"
          />
        </div>
      </div>

      {/* ACCOUNT TYPE */}
      <div className="rf-group">
        <label className="rf-label" htmlFor="role">
          <span>Account Type</span>
        </label>

        <div className="rf-input-wrap">
          <span className="rf-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="4" y="5" width="16" height="15" rx="3" />
              <path d="M8 3v4M16 3v4M4 10h16M8 14h8" />
            </svg>
          </span>

          <select
            className="rf-select"
            id="role"
            name="role"
            value={formData.role}
            onChange={handleChange}
          >
            <option value="pet_owner">Pet Owner</option>
            <option value="veterinarian">
              Veterinary Professional
            </option>
          </select>

          <span
            className="rf-select-arrow"
            aria-hidden="true"
          >
            ▾
          </span>
        </div>

        <div className="rf-role-note">
          <span
            className="rf-role-note-icon"
            aria-hidden="true"
          >
            🐾
          </span>
          <span>
            Veterinarian accounts require administrator verification before clinical access.
          </span>
        </div>
      </div>

      {/* PASSWORD */}
      <div className="rf-group">
        <label className="rf-label" htmlFor="registerPassword">
          <span>
            Password
            <span className="rf-required">*</span>
          </span>
        </label>

        <div className="rf-input-wrap">
          <span className="rf-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="5" y="10" width="14" height="11" rx="3" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>
          </span>

          <input
            className="rf-input rf-password-input"
            id="registerPassword"
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a password"
            autoComplete="new-password"
          />

          <button
            type="button"
            className="rf-eye-button"
            onClick={() => setShowPassword((previous) => !previous)}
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

        {password && (
          <div className="rf-strength">
            <div
              className="rf-strength-bars"
              aria-hidden="true"
            >
              {[1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className="rf-strength-bar"
                  style={{
                    background:
                      level <= strength
                        ? strengthColor
                        : "#e8eee8",
                  }}
                />
              ))}
            </div>

            <div className="rf-strength-text">
              <span>Password strength</span>
              <span style={{ color: strengthColor }}>
                {strengthLabel}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* CONFIRM PASSWORD */}
      <div className="rf-group">
        <label className="rf-label" htmlFor="confirmPassword">
          <span>
            Confirm Password
            <span className="rf-required">*</span>
          </span>
        </label>

        <div className="rf-input-wrap">
          <span className="rf-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="5" y="10" width="14" height="11" rx="3" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              <path d="m9 15 2 2 4-4" />
            </svg>
          </span>

          <input
            className="rf-input rf-password-input"
            id="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm your password"
            autoComplete="new-password"
          />

          <button
            type="button"
            className="rf-eye-button"
            onClick={() =>
              setShowConfirmPassword((previous) => !previous)
            }
            aria-label={
              showConfirmPassword
                ? "Hide confirmed password"
                : "Show confirmed password"
            }
            aria-pressed={showConfirmPassword}
          >
            {showConfirmPassword ? (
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
        <div className="rf-error" role="alert">
          <span className="rf-error-icon" aria-hidden="true">
            ⚠️
          </span>
          {error}
        </div>
      )}

      {/* SUBMIT */}
      <button type="submit" className="rf-submit" disabled={isSubmitting}>
        <span aria-hidden="true">🐾</span>
        {isSubmitting ? "Creating Account..." : "Create Account"}
        <span className="rf-submit-arrow" aria-hidden="true">
          →
        </span>
      </button>

      <div className="rf-footer-note">
        <span aria-hidden="true">💚</span>
        Start your pet-care journey with us
      </div>
    </form>
  );
};

export default RegisterForm;
