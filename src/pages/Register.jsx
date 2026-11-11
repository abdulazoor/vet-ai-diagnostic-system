
import React from "react";
import RegisterForm from "../components/RegisterForm";

const Register = ({ onNavigate, onRegister }) => {
  const handleRegister = (formData) => {
    onRegister(formData);
  };

  return (
    <div className="register-page-v2">
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Nunito:wght@400;500;600;700;800;900&display=swap");

        .register-page-v2 {
          --mint: #2e9478;
          --mint-dark: #23775f;
          --ink: #203b33;
          --muted: #71877c;
          min-height: 100vh;
          min-height: 100dvh;
          width: 100%;
          background: #fbfcf8;
          color: var(--ink);
          font-family: "DM Sans", sans-serif;
        }

        .register-page-v2 *,
        .register-page-v2 *::before,
        .register-page-v2 *::after {
          box-sizing: border-box;
        }

        .register-page-v2 button {
          font-family: inherit;
        }

        /* ONE CLEAN PAGE GRID */

        .register-v2-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          min-height: 100vh;
          min-height: 100dvh;
          width: 100%;
          max-width: 1800px;
          margin: 0 auto;
        }

        /* LEFT SHOWCASE */

        .register-v2-showcase {
          position: relative;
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
          isolation: isolate;
        }

        .register-v2-showcase::before {
          content: "";
          position: absolute;
          z-index: -1;
          width: 600px;
          height: 600px;
          right: -230px;
          bottom: -220px;
          border: 2px dashed rgba(255,255,255,.7);
          border-radius: 50%;
          animation: registerSpin 50s linear infinite;
        }

        .register-v2-showcase::after {
          content: "";
          position: absolute;
          z-index: -1;
          width: 320px;
          height: 320px;
          right: -140px;
          top: -150px;
          background: rgba(255,255,255,.35);
          border-radius: 50%;
        }

        .register-v2-brand {
          display: flex;
          align-items: center;
          gap: 14px;
          position: relative;
          z-index: 2;
        }

        .register-v2-logo {
          display: grid;
          place-items: center;
          width: 54px;
          height: 54px;
          flex-shrink: 0;
          border-radius: 17px;
          background: linear-gradient(145deg,#3ba58b,#23745f);
          box-shadow: 0 10px 25px rgba(39,128,103,.2);
          font-size: 26px;
          animation: registerWiggle 5s ease-in-out infinite;
        }

        .register-v2-brand h2 {
          margin: 0 0 5px;
          font-family: "Nunito", sans-serif;
          font-size: clamp(13px, 1.2vw, 18px);
          font-weight: 900;
          line-height: 1.3;
        }

        .register-v2-brand span {
          display: block;
          color: var(--mint-dark);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.2px;
          text-transform: uppercase;
        }

        /* WELCOME CONTENT */

        .register-v2-welcome {
          position: relative;
          z-index: 2;
          margin: 35px 0 15px;
          animation: registerRise .8s ease both;
        }

        .register-v2-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border: 1px solid #c4e6cf;
          border-radius: 100px;
          background: rgba(255,255,255,.75);
          color: var(--mint-dark);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: .9px;
          text-transform: uppercase;
        }

        .register-v2-welcome h1 {
          margin: 24px 0 18px;
          font-family: "Nunito", sans-serif;
          font-size: clamp(42px, 4.4vw, 76px);
          font-weight: 900;
          letter-spacing: -2.5px;
          line-height: 1.1;
        }

        .register-v2-welcome h1 span {
          color: var(--mint);
        }

        .register-v2-welcome p {
          max-width: 490px;
          margin: 0;
          color: #668075;
          font-size: 15px;
          line-height: 1.85;
        }

        /* DOG IMAGE */

        .register-v2-photo-area {
          position: relative;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          min-height: 300px;
          margin-top: 20px;
        }

        .register-v2-photo-ring {
          position: absolute;
          bottom: -100px;
          width: min(90%, 450px);
          height: 360px;
          border-radius: 220px 220px 0 0;
          background: rgba(255,255,255,.38);
        }

        .register-v2-dog {
          position: relative;
          display: block;
          width: min(78%, 360px);
          height: 300px;
          border: 8px solid rgba(255,255,255,.85);
          border-radius: 200px 200px 25px 25px;
          object-fit: cover;
          object-position: center 38%;
          box-shadow: 0 20px 50px rgba(40,94,62,.17);
          animation: registerDogIn 1s .15s both;
        }

        .register-v2-float {
          position: absolute;
          display: grid;
          place-items: center;
          z-index: 3;
          border-radius: 18px;
          background: white;
          box-shadow: 0 12px 28px rgba(40,90,60,.12);
          animation: registerFloat 4s ease-in-out infinite;
        }

        .register-v2-float-one {
          top: 25px;
          left: 8%;
          width: 58px;
          height: 58px;
          font-size: 27px;
        }

        .register-v2-float-two {
          top: 70px;
          right: 8%;
          width: 52px;
          height: 52px;
          font-size: 24px;
          animation-delay: -2s;
        }

        .register-v2-float-three {
          right: 4%;
          bottom: 30px;
          padding: 12px 16px;
          color: var(--mint-dark);
          font-size: 12px;
          font-weight: 800;
          animation-delay: -1s;
        }

        /* RIGHT FORM AREA */

        .register-v2-form-side {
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

        .register-v2-form-content {
          width: 100%;
          max-width: 520px;
          min-width: 0;
          animation: registerRise .8s .1s both;
        }

        .register-v2-form-eyebrow {
          display: inline-block;
          margin-bottom: 12px;
          color: var(--mint-dark);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .register-v2-form-content > h2 {
          margin: 0 0 10px;
          font-family: "Nunito", sans-serif;
          font-size: clamp(32px, 3.3vw, 48px);
          font-weight: 900;
          letter-spacing: -1.5px;
          line-height: 1.15;
        }

        .register-v2-form-subtitle {
          margin: 0 0 28px;
          color: var(--muted);
          font-size: 14px;
          line-height: 1.7;
        }

        /* REGISTRATION FORM CARD */

        .register-v2-form-card {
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

        /* PRESERVE EXISTING REGISTERFORM
           BUT MAKE ITS FIELDS SPACIOUS */

        .register-v2-form-card form {
          width: 100%;
          max-width: 100%;
          min-width: 0;
        }

        .register-v2-form-card label {
          color: #34483e;
          font-size: 13px;
          font-weight: 700;
        }

        .register-v2-form-card input:not([type="checkbox"]):not([type="radio"]),
        .register-v2-form-card select,
        .register-v2-form-card textarea {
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

        .register-v2-form-card input:not([type="checkbox"]):not([type="radio"]):focus,
        .register-v2-form-card select:focus,
        .register-v2-form-card textarea:focus {
          outline: none;
          border-color: #45ac88;
          box-shadow: 0 0 0 4px rgba(69,172,136,.12);
        }

        .register-v2-form-card button[type="submit"] {
          transition:
            transform .25s ease,
            box-shadow .25s ease;
        }

        .register-v2-form-card button[type="submit"]:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(40,126,105,.17);
        }

        /* SIGN IN FOOTER */

        .register-v2-footer {
          margin-top: 24px;
          padding-top: 22px;
          border-top: 1px solid #edf0e9;
          text-align: center;
        }

        .register-v2-footer p {
          margin: 0;
          color: #77887c;
          font-size: 14px;
          line-height: 1.7;
        }

        .register-v2-footer .text-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 5px 8px;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: var(--mint-dark);
          font: inherit;
          font-weight: 900;
          cursor: pointer;
          transition:
            color .25s ease,
            background .25s ease,
            transform .25s ease;
        }

        .register-v2-footer .text-button:hover {
          background: #e8f6ed;
          color: #155e4b;
          transform: translateY(-2px);
        }

        .register-v2-footer .text-button:focus-visible {
          outline: 3px solid var(--mint);
          outline-offset: 3px;
        }

        .register-v2-bottom-note {
          margin-top: 25px;
          text-align: center;
          color: #91a096;
          font-size: 12px;
        }

        /* ANIMATIONS */

        @keyframes registerRise {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes registerDogIn {
          from {
            opacity: 0;
            transform: translateY(45px) scale(.92);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes registerFloat {
          0%, 100% { translate: 0 0; }
          50% { translate: 0 -13px; }
        }

        @keyframes registerSpin {
          to { transform: rotate(360deg); }
        }

        @keyframes registerWiggle {
          0%, 88%, 100% { transform: rotate(0deg); }
          92% { transform: rotate(-12deg); }
          96% { transform: rotate(10deg); }
        }

        /* LAPTOP */

        @media (max-width: 1199px) and (min-width: 851px) {
          .register-v2-showcase {
            padding: 32px;
          }

          .register-v2-welcome h1 {
            font-size: 46px;
          }

          .register-v2-form-side {
            padding: 35px;
          }

          .register-v2-dog {
            height: 255px;
          }
        }

        /* TABLET */

        @media (max-width: 850px) {
          .register-v2-layout {
            grid-template-columns: 1fr;
          }

          .register-v2-showcase {
            min-height: auto;
            padding: 32px;
          }

          .register-v2-welcome {
            margin-top: 35px;
          }

          .register-v2-welcome h1 {
            font-size: clamp(38px, 6vw, 55px);
          }

          .register-v2-photo-area {
            min-height: 245px;
          }

          .register-v2-dog {
            width: 245px;
            height: 240px;
          }

          .register-v2-form-side {
            min-height: auto;
            padding: 50px 24px 65px;
          }

          .register-v2-form-content {
            max-width: 560px;
          }
        }

        /* MOBILE */

        @media (max-width: 520px) {
          .register-v2-showcase {
            padding: 23px;
          }

          .register-v2-brand h2 {
            font-size: 12px;
          }

          .register-v2-logo {
            width: 43px;
            height: 43px;
            border-radius: 13px;
            font-size: 22px;
          }

          .register-v2-brand span {
            font-size: 9px;
          }

          .register-v2-welcome h1 {
            font-size: clamp(34px, 9vw, 44px);
            letter-spacing: -1.5px;
          }

          .register-v2-welcome p {
            font-size: 13px;
          }

          .register-v2-photo-area {
            min-height: 210px;
          }

          .register-v2-dog {
            width: 210px;
            height: 205px;
            border-width: 6px;
          }

          .register-v2-float-one {
            width: 44px;
            height: 44px;
            font-size: 21px;
          }

          .register-v2-float-two {
            width: 43px;
            height: 43px;
            font-size: 20px;
          }

          .register-v2-float-three {
            padding: 9px 12px;
            font-size: 10px;
          }

          .register-v2-form-side {
            padding: 40px 16px 55px;
          }

          .register-v2-form-content > h2 {
            font-size: 34px;
          }

          .register-v2-form-card {
            padding: 22px 18px;
            border-radius: 20px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .register-page-v2 *,
          .register-page-v2 *::before,
          .register-page-v2 *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div className="register-v2-layout">
        {/* LEFT: PET SHOWCASE */}
        <section className="register-v2-showcase">
          <div className="register-v2-brand">
            <div className="register-v2-logo">🐾</div>

            <div>
              <h2>Veterinary Diagnostic Support System</h2>
              <span>Pet Care Portal</span>
            </div>
          </div>

          <div className="register-v2-welcome">
            <span className="register-v2-badge">
              🐾 Welcome, Pet Lover!
            </span>

            <h1>
              A happier life
              <br />
              for every
              <br />
              <span>little paw. 💚</span>
            </h1>

            <p>
              Join our pet care community and access
              AI-assisted veterinary diagnostic support
              features, designed to help you take better
              care of your furry companions.
            </p>
          </div>

          <div className="register-v2-photo-area">
            <div
              className="register-v2-photo-ring"
              aria-hidden="true"
            />

            <img
              className="register-v2-dog"
              src="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=85"
              alt="Happy golden retriever dog"
            />

            <div
              className="register-v2-float register-v2-float-one"
              aria-hidden="true"
            >
              🐾
            </div>

            <div
              className="register-v2-float register-v2-float-two"
              aria-hidden="true"
            >
              💚
            </div>

            <div
              className="register-v2-float register-v2-float-three"
              aria-hidden="true"
            >
              🐶 Made for pet lovers
            </div>
          </div>
        </section>

        {/* RIGHT: REGISTRATION */}
        <section className="register-v2-form-side">
          <div className="register-v2-form-content">
            <span className="register-v2-form-eyebrow">
              ✨ JOIN OUR PET COMMUNITY
            </span>

            <h2>Create Your Account 🐾</h2>

            <p className="register-v2-form-subtitle">
              Register to use the veterinary diagnostic
              support system.
            </p>

            <div className="register-v2-form-card">
              <RegisterForm onRegister={handleRegister} />

              <div className="register-v2-footer">
                <p>
                  Already have an account?{" "}
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => onNavigate("login")}
                  >
                    Sign in
                  </button>
                </p>
              </div>
            </div>

            <div className="register-v2-bottom-note">
              Made with 💚 for every little paw
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Register;
