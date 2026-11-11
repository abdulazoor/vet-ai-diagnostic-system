
import React from "react";
import LoginForm from "../components/LoginForm";

const Login = ({ onNavigate, onLogin }) => {
  const handleLogin = (formData) => {
    onLogin(formData);
  };

  return (
    <div className="pet-login-page">
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Nunito:wght@400;500;600;700;800;900&display=swap");

        /* ========================================
           MAIN PAGE
        ======================================== */

        .pet-login-page {
          --pet-green: #2e9478;
          --pet-green-dark: #23775f;
          --pet-dark: #203b33;
          --pet-muted: #71877c;

          width: 100%;
          min-height: 100vh;
          min-height: 100dvh;
          background: #fffefa;
          color: var(--pet-dark);
          font-family: "DM Sans", sans-serif;
          overflow-x: clip;
        }

        .pet-login-page *,
        .pet-login-page *::before,
        .pet-login-page *::after {
          box-sizing: border-box;
        }

        .pet-login-page button {
          font-family: inherit;
        }

        /* ========================================
           DESKTOP SPLIT LAYOUT
        ======================================== */

        .pet-login-layout {
          display: grid;
          grid-template-columns:
            minmax(0, 1fr)
            minmax(0, 1fr);

          width: 100%;
          max-width: 1800px;
          min-height: 100vh;
          min-height: 100dvh;
          margin: 0 auto;
        }

        /* ========================================
           LEFT PET SHOWCASE
        ======================================== */

        .pet-login-showcase {
          position: relative;
          isolation: isolate;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-width: 0;
          min-height: 100vh;
          padding: clamp(32px, 4vw, 70px);
          background: linear-gradient(
            145deg,
            #dff2e5 0%,
            #eaf8ec 52%,
            #ccebd9 100%
          );
          overflow: hidden;
        }

        .pet-login-showcase::before {
          content: "";
          position: absolute;
          z-index: -1;
          width: 600px;
          height: 600px;
          right: -230px;
          bottom: -220px;
          border: 2px dashed rgba(255,255,255,.7);
          border-radius: 50%;
          pointer-events: none;
          animation: petLoginSpin 50s linear infinite;
        }

        .pet-login-showcase::after {
          content: "";
          position: absolute;
          z-index: -1;
          width: 320px;
          height: 320px;
          right: -140px;
          top: -150px;
          background: rgba(255,255,255,.35);
          border-radius: 50%;
          pointer-events: none;
        }

        /* ========================================
           BRAND
        ======================================== */

        .pet-login-brand {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .pet-login-logo {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 54px;
          height: 54px;
          border-radius: 17px;
          background: linear-gradient(
            145deg,
            #3ba58b,
            #23745f
          );
          box-shadow: 0 10px 25px rgba(39,128,103,.2);
          font-size: 26px;
          animation: petLoginWiggle 5s ease-in-out infinite;
        }

        .pet-login-brand h2 {
          margin: 0 0 5px;
          font-family: "Nunito", sans-serif;
          font-size: clamp(13px, 1.2vw, 18px);
          font-weight: 900;
          line-height: 1.3;
        }

        .pet-login-brand span {
          display: block;
          color: var(--pet-green-dark);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.2px;
          text-transform: uppercase;
        }

        /* ========================================
           WELCOME CONTENT
        ======================================== */

        .pet-login-welcome {
          position: relative;
          z-index: 2;
          margin: 35px 0 15px;
          animation: petLoginRise .8s ease both;
        }

        .pet-login-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border: 1px solid #c4e6cf;
          border-radius: 100px;
          background: rgba(255,255,255,.75);
          color: var(--pet-green-dark);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: .9px;
          text-transform: uppercase;
        }

        .pet-login-welcome h1 {
          margin: 24px 0 18px;
          font-family: "Nunito", sans-serif;
          font-size: clamp(42px, 4.4vw, 76px);
          font-weight: 900;
          letter-spacing: -2.5px;
          line-height: 1.1;
        }

        .pet-login-welcome h1 span {
          color: var(--pet-green);
        }

        .pet-login-welcome p {
          max-width: 490px;
          margin: 0;
          color: #668075;
          font-size: 15px;
          line-height: 1.85;
        }

        /* ========================================
           CUTE PET PHOTOGRAPHY
        ======================================== */

        .pet-login-photo-area {
          position: relative;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          min-height: 300px;
          margin-top: 20px;
        }

        .pet-login-photo-ring {
          position: absolute;
          bottom: -100px;
          width: min(90%, 450px);
          height: 360px;
          border-radius: 220px 220px 0 0;
          background: rgba(255,255,255,.38);
        }

        .pet-login-dog {
          position: relative;
          display: block;
          width: min(78%, 360px);
          height: 300px;
          border: 8px solid rgba(255,255,255,.85);
          border-radius: 200px 200px 25px 25px;
          object-fit: cover;
          object-position: center 38%;
          box-shadow: 0 20px 50px rgba(40,94,62,.17);
          animation: petLoginDogIn 1s .15s both;
        }

        /* ========================================
           FLOATING PET DECORATIONS
        ======================================== */

        .pet-login-float {
          position: absolute;
          z-index: 3;
          display: grid;
          place-items: center;
          border-radius: 18px;
          background: white;
          box-shadow: 0 12px 28px rgba(40,90,60,.12);
          animation: petLoginFloat 4s ease-in-out infinite;
        }

        .pet-login-float-one {
          top: 25px;
          left: 8%;
          width: 58px;
          height: 58px;
          font-size: 27px;
        }

        .pet-login-float-two {
          top: 70px;
          right: 8%;
          width: 52px;
          height: 52px;
          font-size: 24px;
          animation-delay: -2s;
        }

        .pet-login-float-three {
          right: 4%;
          bottom: 30px;
          padding: 12px 16px;
          color: var(--pet-green-dark);
          font-size: 12px;
          font-weight: 800;
          animation-delay: -1s;
        }

        /* ========================================
           RIGHT LOGIN PANEL
        ======================================== */

        .pet-login-form-side {
          display: flex;
          justify-content: center;
          align-items: center;
          min-width: 0;
          min-height: 100vh;
          padding: clamp(35px, 5vw, 85px);
          background:
            radial-gradient(
              ellipse at 100% 0%,
              rgba(223,245,230,.65),
              transparent 55%
            ),
            #fffefa;
        }

        .pet-login-form-content {
          width: 100%;
          max-width: 520px;
          min-width: 0;
          animation: petLoginRise .8s .1s both;
        }

        .pet-login-form-eyebrow {
          display: inline-block;
          margin-bottom: 12px;
          color: var(--pet-green-dark);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .pet-login-form-content > h2 {
          margin: 0 0 10px;
          font-family: "Nunito", sans-serif;
          font-size: clamp(32px, 3.3vw, 48px);
          font-weight: 900;
          letter-spacing: -1.5px;
          line-height: 1.15;
        }

        .pet-login-form-subtitle {
          margin: 0 0 28px;
          color: var(--pet-muted);
          font-size: 14px;
          line-height: 1.7;
        }

        /* ========================================
           LOGIN FORM CARD
        ======================================== */

        .pet-login-form-card {
          width: 100%;
          min-width: 0;
          padding: clamp(22px, 2.8vw, 38px);
          border: 1px solid #e5eee6;
          border-radius: 26px;
          background: #fff;
          box-shadow:
            0 20px 60px rgba(39,76,53,.065),
            0 2px 8px rgba(39,76,53,.025);
        }

        /* EXISTING LOGINFORM */

        .pet-login-form-card form {
          width: 100%;
          max-width: 100%;
          min-width: 0;
        }

        .pet-login-form-card label {
          color: #34483e;
          font-size: 13px;
          font-weight: 700;
        }

        .pet-login-form-card input:not([type="checkbox"]):not([type="radio"]),
        .pet-login-form-card select,
        .pet-login-form-card textarea {
          width: 100%;
          max-width: 100%;
          min-width: 0;
          min-height: 48px;
          border-radius: 12px;
          font-family: inherit;
          font-size: 14px;
          transition:
            border-color .25s ease,
            box-shadow .25s ease;
        }

        .pet-login-form-card input:not([type="checkbox"]):not([type="radio"]):focus,
        .pet-login-form-card select:focus,
        .pet-login-form-card textarea:focus {
          outline: none;
          border-color: #45ac88;
          box-shadow: 0 0 0 4px rgba(69,172,136,.12);
        }

        .pet-login-form-card button[type="submit"] {
          transition:
            transform .25s ease,
            box-shadow .25s ease;
        }

        .pet-login-form-card button[type="submit"]:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(40,126,105,.17);
        }

        /* ========================================
           CREATE ACCOUNT FOOTER
        ======================================== */

        .pet-login-footer {
          margin-top: 24px;
          padding-top: 22px;
          border-top: 1px solid #edf0e9;
          text-align: center;
        }

        .pet-login-footer p {
          margin: 0;
          color: #77887c;
          font-size: 14px;
          line-height: 1.7;
        }

        .pet-login-footer .text-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 5px 8px;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: var(--pet-green-dark);
          font: inherit;
          font-weight: 900;
          cursor: pointer;
          transition:
            color .25s ease,
            background .25s ease,
            transform .25s ease;
        }

        .pet-login-footer .text-button:hover {
          background: #e8f6ed;
          color: #155e4b;
          transform: translateY(-2px);
        }

        .pet-login-footer .text-button:focus-visible {
          outline: 3px solid var(--pet-green);
          outline-offset: 3px;
        }

        .pet-login-bottom-note {
          margin-top: 25px;
          text-align: center;
          color: #91a096;
          font-size: 12px;
        }

        /* ========================================
           ANIMATIONS
        ======================================== */

        @keyframes petLoginRise {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes petLoginDogIn {
          from {
            opacity: 0;
            transform: translateY(45px) scale(.92);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes petLoginFloat {
          0%, 100% {
            translate: 0 0;
          }
          50% {
            translate: 0 -13px;
          }
        }

        @keyframes petLoginSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes petLoginWiggle {
          0%, 88%, 100% {
            transform: rotate(0deg);
          }
          92% {
            transform: rotate(-12deg);
          }
          96% {
            transform: rotate(10deg);
          }
        }

        /* ========================================
           LAPTOP
        ======================================== */

        @media (max-width: 1199px) and (min-width: 851px) {
          .pet-login-showcase {
            padding: 32px;
          }

          .pet-login-welcome h1 {
            font-size: 46px;
          }

          .pet-login-form-side {
            padding: 35px;
          }

          .pet-login-dog {
            height: 255px;
          }
        }

        /* ========================================
           TABLET
        ======================================== */

        @media (max-width: 850px) {
          .pet-login-layout {
            grid-template-columns: 1fr;
          }

          .pet-login-showcase {
            min-height: auto;
            padding: 32px;
          }

          .pet-login-welcome {
            margin-top: 35px;
          }

          .pet-login-welcome h1 {
            font-size: clamp(38px, 6vw, 55px);
          }

          .pet-login-photo-area {
            min-height: 245px;
          }

          .pet-login-dog {
            width: 245px;
            height: 240px;
          }

          .pet-login-form-side {
            min-height: auto;
            padding: 50px 24px 65px;
          }

          .pet-login-form-content {
            max-width: 560px;
          }
        }

        /* ========================================
           MOBILE
        ======================================== */

        @media (max-width: 520px) {
          .pet-login-showcase {
            padding: 23px;
          }

          .pet-login-brand h2 {
            font-size: 12px;
          }

          .pet-login-logo {
            width: 43px;
            height: 43px;
            border-radius: 13px;
            font-size: 22px;
          }

          .pet-login-brand span {
            font-size: 9px;
          }

          .pet-login-welcome h1 {
            font-size: clamp(34px, 9vw, 44px);
            letter-spacing: -1.5px;
          }

          .pet-login-welcome p {
            font-size: 13px;
          }

          .pet-login-photo-area {
            min-height: 210px;
          }

          .pet-login-dog {
            width: 210px;
            height: 205px;
            border-width: 6px;
          }

          .pet-login-float-one {
            width: 44px;
            height: 44px;
            font-size: 21px;
          }

          .pet-login-float-two {
            width: 43px;
            height: 43px;
            font-size: 20px;
          }

          .pet-login-float-three {
            padding: 9px 12px;
            font-size: 10px;
          }

          .pet-login-form-side {
            padding: 40px 16px 55px;
          }

          .pet-login-form-content > h2 {
            font-size: 34px;
          }

          .pet-login-form-card {
            padding: 22px 18px;
            border-radius: 20px;
          }
        }

        /* ========================================
           REDUCED MOTION ACCESSIBILITY
        ======================================== */

        @media (prefers-reduced-motion: reduce) {
          .pet-login-page *,
          .pet-login-page *::before,
          .pet-login-page *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div className="pet-login-layout">
        {/* LEFT: PET WELCOME SHOWCASE */}
        <section className="pet-login-showcase">
          <div className="pet-login-brand">
            <div className="pet-login-logo">🐾</div>

            <div>
              <h2>Veterinary Diagnostic Support System</h2>
              <span>Pet Care Portal</span>
            </div>
          </div>

          <div className="pet-login-welcome">
            <span className="pet-login-badge">
              🐾 Welcome Back, Pet Lover!
            </span>

            <h1>
              Happy paws,
              <br />
              happy
              <br />
              <span>home. 💚</span>
            </h1>

            <p>
              Your pet care journey continues here.
              Sign in to manage your pet profiles and
              access veterinary diagnostic support
              features for your furry companions.
            </p>
          </div>

          <div className="pet-login-photo-area">
            <div
              className="pet-login-photo-ring"
              aria-hidden="true"
            />

            <img
              className="pet-login-dog"
              src="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=85"
              alt="Happy golden retriever dog"
            />

            <div
              className="pet-login-float pet-login-float-one"
              aria-hidden="true"
            >
              🐾
            </div>

            <div
              className="pet-login-float pet-login-float-two"
              aria-hidden="true"
            >
              💚
            </div>

            <div
              className="pet-login-float pet-login-float-three"
              aria-hidden="true"
            >
              🐶 Made for pet lovers
            </div>
          </div>
        </section>

        {/* RIGHT: LOGIN FORM */}
        <section className="pet-login-form-side">
          <div className="pet-login-form-content">
            <span className="pet-login-form-eyebrow">
              ✨ YOUR PET CARE SPACE
            </span>

            <h2>Welcome Back! 🐾</h2>

            <p className="pet-login-form-subtitle">
              Sign in to access your account.
            </p>

            <div className="pet-login-form-card">
              <LoginForm onLogin={handleLogin} />

              <div className="pet-login-footer">
                <p>
                  Don't have an account?{" "}
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => onNavigate("register")}
                  >
                    Create an account
                  </button>
                </p>
              </div>
            </div>

            <div className="pet-login-bottom-note">
              Made with 💚 for every little paw
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Login;
