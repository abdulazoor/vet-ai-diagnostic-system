
import React from "react";

const PetOwnerDashboard = ({ onNavigate, onLogout }) => {
  return (
    <div className="pet-dashboard">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Nunito:wght@400;500;600;700;800;900&display=swap');

        .pet-dashboard {
          --pet-green: #287e69;
          --pet-dark: #233c36;
          --pet-muted: #71837b;
          --pet-cream: #fbfaf5;
          --pet-mint: #e8f5ec;
          --pet-border: #e6eee6;

          min-height: 100vh;
          min-height: 100dvh;
          background: var(--pet-cream);
          color: var(--pet-dark);
          font-family: "DM Sans", sans-serif;
          overflow: hidden;
          position: relative;
          isolation: isolate;
        }

        .pet-dashboard *,
        .pet-dashboard *::before,
        .pet-dashboard *::after {
          box-sizing: border-box;
        }

        .pet-dashboard button {
          font-family: inherit;
        }

        .pet-dashboard button:focus-visible {
          outline: 3px solid #287e69;
          outline-offset: 4px;
        }

        /* BACKGROUND */

        .pet-dashboard::before {
          content: "";
          position: absolute;
          width: 650px;
          height: 650px;
          top: -300px;
          right: -260px;
          border-radius: 50%;
          background: #e5f5e9;
          filter: blur(60px);
          z-index: -1;
          pointer-events: none;
          animation: petBreathing 9s ease-in-out infinite alternate;
        }

        .pet-dashboard::after {
          content: "";
          position: absolute;
          width: 500px;
          height: 500px;
          left: -250px;
          bottom: -200px;
          border-radius: 50%;
          background: #fff0dc;
          filter: blur(70px);
          z-index: -1;
          pointer-events: none;
        }

        @keyframes petBreathing {
          from { transform: scale(1); }
          to { transform: scale(1.18); }
        }

        /* HEADER */

        .pet-header {
          width: 100%;
          min-height: 88px;
          padding: 16px clamp(20px, 5vw, 85px);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          background: rgba(255,255,255,.86);
          border-bottom: 1px solid #e8eee7;
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          position: relative;
          z-index: 10;
          animation: petSlideDown .7s ease both;
        }

        .pet-brand {
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 0;
        }

        .pet-logo {
          width: 52px;
          height: 52px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          background: linear-gradient(145deg,#3ba58b,#23745f);
          color: white;
          font-size: 26px;
          border-radius: 17px;
          box-shadow: 0 7px 18px rgba(39,128,103,.2);
          animation: petLogoBounce 4s ease-in-out infinite;
        }

        @keyframes petLogoBounce {
          0%, 90%, 100% { transform: rotate(0deg); }
          94% { transform: rotate(-12deg); }
          97% { transform: rotate(9deg); }
        }

        .pet-brand h2 {
          margin: 0 0 4px;
          font-family: "Nunito", sans-serif;
          font-size: clamp(13px,1.5vw,18px);
          font-weight: 900;
          line-height: 1.3;
          letter-spacing: -.4px;
        }

        .pet-brand span {
          font-size: 11px;
          font-weight: 800;
          color: var(--pet-green);
          letter-spacing: 1.4px;
          text-transform: uppercase;
        }

        .pet-logout {
          border: 1px solid #e9dcd7;
          border-radius: 50px;
          background: #fff8f5;
          color: #a65e50;
          padding: 12px 23px;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          transition: all .3s ease;
          flex-shrink: 0;
        }

        .pet-logout:hover {
          background: #ffeae3;
          border-color: #e8b4a7;
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(166,94,80,.12);
        }

        /* MAIN */

        .pet-main {
          width: min(100%, 1350px);
          margin: 0 auto;
          padding: 42px clamp(20px,5vw,65px) 90px;
        }

        /* HERO */

        .pet-hero {
          position: relative;
          display: grid;
          grid-template-columns: 1.1fr .9fr;
          min-height: 375px;
          border-radius: 34px;
          overflow: hidden;
          background: linear-gradient(115deg,#e5f4e8 0%,#eff8ec 55%,#d7eedc 100%);
          border: 1px solid #dcebdd;
          box-shadow: 0 15px 45px rgba(53,101,74,.07);
          animation: petRise .85s ease both;
        }

        .pet-hero-content {
          position: relative;
          z-index: 2;
          padding: clamp(30px,5vw,65px);
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
        }

        .pet-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 9px 15px;
          border: 1px solid #cbe7d3;
          border-radius: 100px;
          background: rgba(255,255,255,.72);
          color: var(--pet-green);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          margin: 0 0 20px;
        }

        .pet-eyebrow-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #40bd8a;
          box-shadow: 0 0 0 4px rgba(64,189,138,.13);
          animation: petPulse 2s infinite;
        }

        @keyframes petPulse {
          50% { box-shadow: 0 0 0 8px rgba(64,189,138,0); }
        }

        .pet-hero h1 {
          margin: 0 0 18px;
          font-family: "Nunito", sans-serif;
          font-size: clamp(38px,5vw,65px);
          font-weight: 900;
          letter-spacing: -2.5px;
          line-height: 1.12;
        }

        .pet-hero h1 span {
          color: #31977c;
          display: inline-block;
        }

        .pet-hero-description {
          max-width: 460px;
          margin: 0;
          color: #688076;
          font-size: 15px;
          line-height: 1.85;
        }

        .pet-hero-decoration {
          position: absolute;
          right: -90px;
          bottom: -130px;
          width: 500px;
          height: 500px;
          border-radius: 50%;
          background: rgba(255,255,255,.34);
          pointer-events: none;
        }

        .pet-hero-decoration::before {
          content: "";
          position: absolute;
          inset: 50px;
          border: 2px dashed rgba(255,255,255,.55);
          border-radius: 50%;
          animation: petRotate 45s linear infinite;
        }

        @keyframes petRotate {
          to { transform: rotate(360deg); }
        }

        .pet-hero-visual {
          position: relative;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          min-width: 0;
          overflow: hidden;
        }

        .pet-hero-photo {
          position: absolute;
          z-index: 1;
          width: min(85%,390px);
          height: 330px;
          bottom: -12px;
          object-fit: cover;
          object-position: center 40%;
          border-radius: 190px 190px 24px 24px;
          border: 8px solid rgba(255,255,255,.75);
          box-shadow: 0 18px 45px rgba(37,93,64,.15);
          animation: petPhotoAppear 1.1s .2s both;
        }

        @keyframes petPhotoAppear {
          from { opacity: 0; transform: translateY(50px) scale(.9); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .pet-floating {
          position: absolute;
          z-index: 3;
          display: grid;
          place-items: center;
          background: white;
          border-radius: 18px;
          box-shadow: 0 12px 30px rgba(42,102,69,.12);
          animation: petFloat 4s ease-in-out infinite;
        }

        .pet-floating-one {
          top: 60px;
          left: 3%;
          width: 60px;
          height: 60px;
          font-size: 29px;
          transform: rotate(-12deg);
        }

        .pet-floating-two {
          right: 7%;
          top: 90px;
          width: 52px;
          height: 52px;
          font-size: 24px;
          animation-delay: -2s;
        }

        .pet-floating-three {
          bottom: 42px;
          right: 3%;
          padding: 12px 16px;
          color: #35836c;
          font-size: 12px;
          font-weight: 900;
          animation-delay: -1s;
        }

        @keyframes petFloat {
          0%,100% { translate: 0 0; }
          50% { translate: 0 -13px; }
        }

        /* SECTION */

        .pet-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin: 46px 0 23px;
          animation: petRise .8s .12s both;
        }

        .pet-section-heading h2 {
          margin: 0 0 7px;
          font-family: "Nunito",sans-serif;
          font-size: clamp(25px,3vw,34px);
          font-weight: 900;
          letter-spacing: -1px;
        }

        .pet-section-heading p {
          margin: 0;
          font-size: 14px;
          color: var(--pet-muted);
          line-height: 1.6;
        }

        .pet-section-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 15px;
          border-radius: 100px;
          background: #e8f4e9;
          color: #39836b;
          font-size: 12px;
          font-weight: 800;
          white-space: nowrap;
        }

        /* CARDS */

        .pet-card-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 23px;
        }

        .pet-action-card {
          position: relative;
          min-width: 0;
          display: flex;
          flex-direction: column;
          text-align: left;
          padding: 0;
          border: 1px solid var(--pet-border);
          border-radius: 25px;
          background: #fff;
          overflow: hidden;
          cursor: pointer;
          box-shadow: 0 7px 24px rgba(44,78,55,.045);
          transition:
            transform .45s cubic-bezier(.2,.8,.2,1),
            box-shadow .4s ease,
            border-color .4s ease;
          animation: petRise .8s both;
        }

        .pet-action-card:nth-child(1) { animation-delay: .2s; }
        .pet-action-card:nth-child(2) { animation-delay: .32s; }
        .pet-action-card:nth-child(3) { animation-delay: .44s; }

        .pet-action-card:hover {
          transform: translateY(-12px);
          border-color: #a8d8bd;
          box-shadow: 0 25px 50px rgba(46,96,62,.13);
        }

        .pet-card-image {
          height: 190px;
          position: relative;
          overflow: hidden;
          background: #e6f1e8;
        }

        .pet-card-image img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .75s cubic-bezier(.2,.8,.2,1),
                      filter .5s ease;
        }

        .pet-action-card:hover .pet-card-image img {
          transform: scale(1.11);
          filter: saturate(1.12);
        }

        .pet-card-image::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(to top,rgba(23,50,36,.12),transparent 60%);
          pointer-events: none;
        }

        .pet-card-icon {
          position: absolute;
          z-index: 2;
          bottom: -24px;
          left: 25px;
          width: 54px;
          height: 54px;
          border: 4px solid #fff;
          border-radius: 17px;
          background: #e3f5e8;
          display: grid;
          place-items: center;
          font-size: 24px;
          box-shadow: 0 7px 20px rgba(39,92,55,.1);
          transition: transform .4s ease;
        }

        .pet-action-card:hover .pet-card-icon {
          transform: rotate(-12deg) scale(1.12);
        }

        .pet-card-body {
          position: relative;
          display: flex;
          flex: 1;
          flex-direction: column;
          padding: 39px 25px 26px;
        }

        .pet-card-body h3 {
          margin: 0 0 11px;
          font-family: "Nunito",sans-serif;
          font-size: 22px;
          font-weight: 900;
          letter-spacing: -.5px;
          color: var(--pet-dark);
        }

        .pet-card-body p {
          margin: 0 0 25px;
          color: #7a8980;
          font-size: 13px;
          line-height: 1.85;
        }

        .pet-card-link {
          display: inline-flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          width: 100%;
          margin-top: auto;
          padding-top: 18px;
          border-top: 1px solid #edf1eb;
          color: var(--pet-green);
          font-size: 13px;
          font-weight: 900;
        }

        .pet-card-arrow {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: #e9f6ed;
          display: grid;
          place-items: center;
          font-size: 19px;
          transition: transform .3s ease,background .3s ease;
        }

        .pet-action-card:hover .pet-card-arrow {
          transform: translateX(5px);
          background: #d1eedb;
        }

        /* FUTURE MODULE */

        .pet-future-card {
          width: 100%;
          text-align: left;
          font-family: inherit;
          color: inherit;
          cursor: pointer;
          transition: transform .3s ease, box-shadow .3s ease, border-color .3s ease;
          position: relative;
          display: flex;
          align-items: center;
          gap: 22px;
          margin-top: 24px;
          padding: 22px 28px;
          border: 1px dashed #d5e1d4;
          border-radius: 23px;
          background: rgba(255,255,255,.72);
          animation: petRise .8s .55s both;
        }

        .pet-future-card:hover {
          transform: translateY(-5px);
          border-color: #a8d8bd;
          box-shadow: 0 16px 35px rgba(46,96,62,.1);
        }

        .pet-future-icon {
          display: grid;
          place-items: center;
          flex-shrink: 0;
          width: 67px;
          height: 67px;
          border-radius: 20px;
          background: #f0f1e9;
          font-size: 30px;
          filter: saturate(.75);
        }

        .pet-future-text {
          flex: 1;
          min-width: 0;
        }

        .pet-future-text h3 {
          margin: 0 0 6px;
          font-family: "Nunito",sans-serif;
          font-size: 19px;
          font-weight: 900;
        }

        .pet-future-text p {
          margin: 0;
          font-size: 13px;
          line-height: 1.6;
          color: #8a968d;
        }

        .pet-coming-soon {
          flex-shrink: 0;
          border-radius: 100px;
          padding: 10px 16px;
          background: #f0f1e9;
          color: #899489;
          font-size: 11px;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: .8px;
        }

        /* FOOTER */

        .pet-dashboard-footer {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 9px;
          padding: 36px 20px 0;
          text-align: center;
          font-size: 12px;
          color: #93a198;
        }

        .pet-footer-heart {
          display: inline-block;
          animation: petHeartbeat 2.5s ease-in-out infinite;
        }

        @keyframes petHeartbeat {
          0%,100% { transform: scale(1); }
          15% { transform: scale(1.2); }
          30% { transform: scale(1); }
          45% { transform: scale(1.13); }
        }

        @keyframes petRise {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes petSlideDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* TABLETS */

        @media (max-width: 1050px) {
          .pet-card-grid {
            gap: 15px;
          }

          .pet-card-image {
            height: 165px;
          }

          .pet-card-body {
            padding-left: 20px;
            padding-right: 20px;
          }

          .pet-hero {
            min-height: 340px;
          }

          .pet-hero-photo {
            height: 285px;
          }
        }

        @media (max-width: 800px) {
          .pet-hero {
            grid-template-columns: 1fr 0.8fr;
          }

          .pet-hero-content {
            padding: 32px;
          }

          .pet-hero h1 {
            font-size: clamp(34px,5vw,48px);
          }

          .pet-hero-description {
            font-size: 13px;
          }

          .pet-card-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }

          .pet-card-grid .pet-action-card:last-child {
            grid-column: 1 / -1;
          }

          .pet-card-grid .pet-action-card:last-child {
            display: grid;
            grid-template-columns: 42% 58%;
          }

          .pet-card-grid .pet-action-card:last-child .pet-card-image {
            height: 100%;
            min-height: 220px;
          }

          .pet-card-grid .pet-action-card:last-child .pet-card-icon {
            bottom: 20px;
          }

          .pet-card-grid .pet-action-card:last-child .pet-card-body {
            padding: 28px;
          }
        }

        /* MOBILE */

        @media (max-width: 600px) {
          .pet-header {
            min-height: 75px;
            padding: 13px 17px;
            gap: 10px;
          }

          .pet-logo {
            width: 42px;
            height: 42px;
            font-size: 22px;
            border-radius: 13px;
          }

          .pet-brand {
            gap: 9px;
          }

          .pet-brand h2 {
            font-size: 12px;
            max-width: 190px;
          }

          .pet-brand span {
            font-size: 9px;
            letter-spacing: .7px;
          }

          .pet-logout {
            padding: 10px 13px;
            font-size: 11px;
          }

          .pet-main {
            padding: 23px 16px 55px;
          }

          .pet-hero {
            display: flex;
            flex-direction: column;
            border-radius: 25px;
          }

          .pet-hero-content {
            padding: 30px 25px 5px;
          }

          .pet-hero h1 {
            font-size: clamp(37px,10vw,49px);
            letter-spacing: -1.7px;
          }

          .pet-hero-description {
            font-size: 13px;
          }

          .pet-hero-visual {
            min-height: 250px;
          }

          .pet-hero-photo {
            width: 240px;
            height: 245px;
            bottom: -20px;
          }

          .pet-floating-one {
            left: 13%;
            top: 30px;
          }

          .pet-floating-two {
            right: 12%;
            top: 45px;
          }

          .pet-floating-three {
            right: 6%;
            bottom: 25px;
          }

          .pet-section-heading {
            margin-top: 35px;
            align-items: flex-start;
          }

          .pet-section-heading h2 {
            font-size: 26px;
          }

          .pet-section-heading p {
            font-size: 12px;
          }

          .pet-section-pill {
            display: none;
          }

          .pet-card-grid {
            grid-template-columns: 1fr;
            gap: 19px;
          }

          .pet-card-grid .pet-action-card:last-child {
            display: flex;
            grid-column: auto;
          }

          .pet-card-grid .pet-action-card:last-child .pet-card-image {
            height: 190px;
            min-height: 0;
          }

          .pet-card-grid .pet-action-card:last-child .pet-card-icon {
            bottom: -24px;
          }

          .pet-card-grid .pet-action-card:last-child .pet-card-body {
            padding: 39px 25px 26px;
          }

          .pet-card-image {
            height: 190px;
          }

          .pet-future-card {
            gap: 13px;
            padding: 18px;
          }

          .pet-future-icon {
            width: 50px;
            height: 50px;
            border-radius: 14px;
            font-size: 23px;
          }

          .pet-future-text h3 {
            font-size: 16px;
          }

          .pet-future-text p {
            font-size: 11px;
          }

          .pet-coming-soon {
            padding: 8px 10px;
            font-size: 9px;
          }
        }

        @media (max-width: 380px) {
          .pet-brand h2 {
            font-size: 10px;
            max-width: 145px;
          }

          .pet-logo {
            width: 37px;
            height: 37px;
          }

          .pet-future-card {
            flex-wrap: wrap;
          }

          .pet-coming-soon {
            margin-left: 63px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .pet-dashboard *,
          .pet-dashboard *::before,
          .pet-dashboard *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* HEADER */}
      <header className="pet-header">
        <div className="pet-brand">
          <div className="pet-logo">🐾</div>

          <div>
            <h2>Veterinary Diagnostic Support System</h2>
            <span>Pet Owner Portal</span>
          </div>
        </div>

        <button
          type="button"
          className="pet-logout"
          onClick={onLogout}
        >
          Logout ↗
        </button>
      </header>

      <main className="pet-main">
        {/* WELCOME HERO */}
        <section className="pet-hero">
          <div className="pet-hero-content">
            <p className="pet-eyebrow">
              <span className="pet-eyebrow-dot" />
              Pet Owner Dashboard
            </p>

            <h1>
              Welcome to
              <br />
              <span>Happy Paws! 🐾</span>
            </h1>

            <p className="pet-hero-description">
              Manage your pets and access the veterinary
              diagnostic support features. Every little
              paw deserves a whole lot of love!
            </p>
          </div>

          <div className="pet-hero-visual">
            <div
              className="pet-hero-decoration"
              aria-hidden="true"
            />

            <img
              className="pet-hero-photo"
              src="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=85"
              alt="Happy golden retriever dog"
            />

            <div
              className="pet-floating pet-floating-one"
              aria-hidden="true"
            >
              🐾
            </div>

            <div
              className="pet-floating pet-floating-two"
              aria-hidden="true"
            >
              💚
            </div>

            <div
              className="pet-floating pet-floating-three"
              aria-hidden="true"
            >
              🐶 Made with love
            </div>
          </div>
        </section>

        {/* FEATURE HEADING */}
        <div className="pet-section-heading">
          <div>
            <h2>Explore Pet Care 🐕</h2>
            <p>
              Everything you need to support your
              furry friend's wellbeing.
            </p>
          </div>

          <div className="pet-section-pill">
            ✨ Your Pet Space
          </div>
        </div>

        {/* FEATURE CARDS */}
        <div className="pet-card-grid">
          {/* MY PETS */}
          <button
            type="button"
            className="pet-action-card"
            onClick={() => onNavigate("pets")}
          >
            <div className="pet-card-image">
              <img
                src="https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=900&q=85"
                alt="Adorable dog looking at the camera"
                loading="lazy"
              />

              <div className="pet-card-icon">🐾</div>
            </div>

            <div className="pet-card-body">
              <h3>My Pets</h3>

              <p>
                Create and manage your pet profiles
                and maintain relevant pet information.
              </p>

              <span className="pet-card-link">
                Manage Pets
                <span className="pet-card-arrow">→</span>
              </span>
            </div>
          </button>

          {/* IMAGE ANALYSIS */}
          <button
            type="button"
            className="pet-action-card"
            onClick={() => onNavigate("image-analysis")}
          >
            <div className="pet-card-image">
              <img
                src="https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=900&q=85"
                alt="Cute cat with bright eyes"
                loading="lazy"
              />

              <div className="pet-card-icon">📷</div>
            </div>

            <div className="pet-card-body">
              <h3>Image Analysis</h3>

              <p>
                Upload pet images for processing by
                the AI image analysis module.
              </p>

              <span className="pet-card-link">
                Upload Image
                <span className="pet-card-arrow">→</span>
              </span>
            </div>
          </button>

          {/* SYMPTOM DATA */}
          <button
            type="button"
            className="pet-action-card"
            onClick={() => onNavigate("symptoms")}
          >
            <div className="pet-card-image">
              <img
                src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=85"
                alt="Friendly dog outdoors"
                loading="lazy"
              />

              <div className="pet-card-icon">🩺</div>
            </div>

            <div className="pet-card-body">
              <h3>Symptom Data</h3>

              <p>
                Enter observable symptoms and other
                medical concerns associated with your pet.
              </p>

              <span className="pet-card-link">
                Enter Symptoms
                <span className="pet-card-arrow">→</span>
              </span>
            </div>
          </button>
        </div>

        {/* SUBMIT VETERINARY CASE — ACTIVE NAVIGATION */}
        <button
          type="button"
          className="pet-future-card"
          onClick={() => onNavigate("submit-case")}
        >
          <div className="pet-future-icon">📨</div>

          <div className="pet-future-text">
            <h3>Submit Veterinary Case</h3>
            <p>
              Send your saved pet symptoms and/or images to a veterinarian for review.
            </p>
          </div>

          <span className="pet-coming-soon">
            Submit Case →
          </span>
        </button>

        {/* CASE HISTORY — ACTIVE NAVIGATION */}
        <button
          type="button"
          className="pet-future-card"
          onClick={() => onNavigate("case-history")}
        >
          <div className="pet-future-icon">📋</div>

          <div className="pet-future-text">
            <h3>Case History</h3>

            <p>
              View maintained veterinary case information.
            </p>
          </div>

          <span className="pet-coming-soon">
            View History →
          </span>
        </button>

        {/* FOOTER */}
        <div className="pet-dashboard-footer">
          <span>Made with</span>
          <span className="pet-footer-heart">💚</span>
          <span>for every little paw</span>
        </div>
      </main>
    </div>
  );
};

export default PetOwnerDashboard;
