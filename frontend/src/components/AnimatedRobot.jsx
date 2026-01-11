import React, { useEffect, useState } from "react";

export default function AnimatedRobot({ state = "idle" }) {
  const [blinkCount, setBlinkCount] = useState(0);

  // Blink every 3-4 seconds
  useEffect(() => {
    if (state === "idle" || state === "typing") {
      const interval = setInterval(() => {
        setBlinkCount((c) => c + 1);
      }, 3500);
      return () => clearInterval(interval);
    }
  }, [state]);

  return (
    <div className={`robot-container ${state}`}>
      <svg
        width="280"
        height="280"
        viewBox="0 0 280 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="robot-svg"
      >
        {/* Success Confetti */}
        {state === "success" && (
          <g className="confetti">
            <circle
              className="confetti-1"
              cx="80"
              cy="60"
              r="3"
              fill="#F47B20"
            />
            <circle
              className="confetti-2"
              cx="200"
              cy="70"
              r="3"
              fill="#9BC56E"
            />
            <circle
              className="confetti-3"
              cx="100"
              cy="50"
              r="3"
              fill="#219079"
            />
            <circle
              className="confetti-4"
              cx="180"
              cy="55"
              r="3"
              fill="#F47B20"
            />
            <circle
              className="confetti-5"
              cx="150"
              cy="45"
              r="3"
              fill="#7056E4"
            />
            <circle
              className="confetti-6"
              cx="220"
              cy="65"
              r="3"
              fill="#9BC56E"
            />
          </g>
        )}

        {/* Body */}
        <g className="robot-body">
          {/* Main body */}
          <rect
            x="90"
            y="120"
            width="100"
            height="100"
            rx="25"
            fill="url(#bodyGradient)"
            className="body-main"
          />

          {/* Body accent line */}
          <rect
            x="100"
            y="130"
            width="80"
            height="3"
            rx="1.5"
            fill="white"
            opacity="0.3"
          />

          {/* Loading spinner on chest */}
          {state === "loading" && (
            <circle
              cx="140"
              cy="170"
              r="15"
              stroke="url(#spinnerGradient)"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              className="chest-spinner"
            />
          )}

          {/* Success checkmark on chest */}
          {state === "success" && (
            <g className="checkmark">
              <circle cx="140" cy="170" r="18" fill="#4DD0B1" opacity="0.2" />
              <path
                d="M130 170 L137 177 L150 164"
                stroke="#4DD0B1"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                className="checkmark-path"
              />
            </g>
          )}
        </g>

        {/* Arms */}
        <g className="robot-arms">
          {/* Left arm */}
          <rect
            x="60"
            y="140"
            width="25"
            height="60"
            rx="12"
            fill="url(#armGradient)"
            className="arm-left"
          />
          <circle
            cx="72.5"
            cy="205"
            r="8"
            fill="#F47B20"
            className="hand-left"
          />

          {/* Right arm */}
          <rect
            x="195"
            y="140"
            width="25"
            height="60"
            rx="12"
            fill="url(#armGradient)"
            className="arm-right"
          />
          <circle
            cx="207.5"
            cy="205"
            r="8"
            fill="#F47B20"
            className="hand-right"
          />
        </g>

        {/* Head */}
        <g className="robot-head">
          {/* Head shape */}
          <rect
            x="95"
            y="50"
            width="90"
            height="80"
            rx="20"
            fill="url(#headGradient)"
          />

          {/* Antenna */}
          <line
            x1="140"
            y1="50"
            x2="140"
            y2="30"
            stroke="#219079"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle
            cx="140"
            cy="25"
            r="5"
            fill="#F47B20"
            className="antenna-bulb"
          />

          {/* Error indicator (sweat drop) */}
          {state === "error" && (
            <g className="sweat-drop">
              <path
                d="M175 70 Q180 75 175 80 Q170 75 175 70"
                fill="#4DD0B1"
                opacity="0.6"
              />
            </g>
          )}

          {/* Eyes container */}
          <g className="eyes-container">
            {/* Left eye background */}
            <ellipse
              cx="115"
              cy="85"
              rx="15"
              ry={state === "loading" ? 2 : 18}
              fill="white"
              className="eye-bg-left"
            />
            {/* Right eye background */}
            <ellipse
              cx="165"
              cy="85"
              rx="15"
              ry={state === "loading" ? 2 : 18}
              fill="white"
              className="eye-bg-right"
            />

            {/* Eye pupils (move based on state) */}
            {state !== "loading" && (
              <>
                <circle
                  cx={state === "typing" ? 120 : 115}
                  cy="85"
                  r={blinkCount % 2 === 0 ? 8 : 0}
                  fill="#1E1E1E"
                  className="pupil-left"
                />
                <circle
                  cx={state === "typing" ? 170 : 165}
                  cy="85"
                  r={blinkCount % 2 === 0 ? 8 : 0}
                  fill="#1E1E1E"
                  className="pupil-right"
                />
              </>
            )}
          </g>

          {/* Hands covering eyes (password state) */}
          {state === "password-hidden" && (
            <g className="covering-hands">
              <ellipse
                cx="115"
                cy="85"
                rx="20"
                ry="25"
                fill="#F47B20"
                opacity="0.9"
                className="hand-cover-left"
              />
              <ellipse
                cx="165"
                cy="85"
                rx="20"
                ry="25"
                fill="#F47B20"
                opacity="0.9"
                className="hand-cover-right"
              />
              {/* Peeking eye */}
              <ellipse cx="168" cy="85" rx="5" ry="8" fill="white" />
              <circle cx="168" cy="85" r="3" fill="#1E1E1E" />
            </g>
          )}

          {/* Mouth */}
          <g className="mouth">
            {state === "success" && (
              <path
                d="M120 105 Q140 115 160 105"
                stroke="#1E1E1E"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
                className="smile"
              />
            )}
            {state === "error" && (
              <path
                d="M120 110 Q140 105 160 110"
                stroke="#EF4444"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
                className="frown"
              />
            )}
            {(state === "idle" ||
              state === "typing" ||
              state === "password-hidden" ||
              state === "loading") && (
              <line
                x1="125"
                y1="108"
                x2="155"
                y2="108"
                stroke="#1E1E1E"
                strokeWidth="3"
                strokeLinecap="round"
                className="neutral-mouth"
              />
            )}
          </g>
        </g>

        {/* Gradients */}
        <defs>
          <linearGradient id="bodyGradient" x1="90" y1="120" x2="190" y2="220">
            <stop offset="0%" stopColor="#219079" />
            <stop offset="100%" stopColor="#9BC56E" />
          </linearGradient>

          <linearGradient id="headGradient" x1="95" y1="50" x2="185" y2="130">
            <stop offset="0%" stopColor="#4DD0B1" />
            <stop offset="100%" stopColor="#219079" />
          </linearGradient>

          <linearGradient id="armGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#219079" />
            <stop offset="100%" stopColor="#7CAA7E" />
          </linearGradient>

          <linearGradient id="spinnerGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4DD0B1" />
            <stop offset="50%" stopColor="#9BC56E" />
            <stop offset="100%" stopColor="#F47B20" />
          </linearGradient>

          {/* Error glow */}
          {state === "error" && (
            <filter id="errorGlow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          )}
        </defs>
      </svg>

      <style jsx global>{`
        @keyframes bob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }

        @keyframes breathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.02); }
        }

        @keyframes leanForward {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(3px) rotate(2deg); }
        }

        @keyframes coverEyes {
          0% { transform: translateX(0) translateY(30px); opacity: 0; }
          100% { transform: translateX(0) translateY(0); opacity: 0.9; }
        }

        @keyframes celebrate {
          0% { transform: rotate(0deg) translateY(0); }
          25% { transform: rotate(-15deg) translateY(-10px); }
          75% { transform: rotate(15deg) translateY(-10px); }
          100% { transform: rotate(0deg) translateY(0); }
        }

        @keyframes confettiFall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100px) rotate(360deg); opacity: 0; }
        }

        @keyframes headShake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        @keyframes errorPulse {
          0%, 100% { filter: drop-shadow(0 0 0px rgba(239, 68, 68, 0)); }
          50% { filter: drop-shadow(0 0 15px rgba(239, 68, 68, 0.6)); }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes loadingPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        @keyframes checkmarkDraw {
          0% { stroke-dashoffset: 50; }
          100% { stroke-dashoffset: 0; }
        }

        @keyframes sparkle {
          0%, 100% { opacity: 0; transform: scale(0); }
          50% { opacity: 1; transform: scale(1); }
        }

        @keyframes sweatDrop {
          0% { transform: translateY(0); opacity: 0; }
          50% { opacity: 0.6; }
          100% { transform: translateY(15px); opacity: 0; }
        }

        .robot-container {
          position: relative;
          width: 280px;
          height: 280px;
        }

        /* IDLE STATE */
        .robot-container.idle .robot-head {
          animation: bob 2s ease-in-out infinite;
        }

        .robot-container.idle .body-main {
          animation: breathe 3s ease-in-out infinite;
        }

        .robot-container.idle .antenna-bulb {
          animation: sparkle 2s ease-in-out infinite;
        }

        /* TYPING STATE */
        .robot-container.typing .robot-head {
          animation: leanForward 1.5s ease-in-out infinite;
        }

        .robot-container.typing .pupil-left,
        .robot-container.typing .pupil-right {
          transition: cx 0.3s ease;
        }

        .robot-container.typing .hand-left,
        .robot-container.typing .hand-right {
          animation: celebrate 0.8s ease-in-out infinite;
        }

        /* PASSWORD HIDDEN STATE */
        .robot-container.password-hidden .covering-hands {
          animation: coverEyes 0.4s ease-out forwards;
        }

        /* SUCCESS STATE */
        .robot-container.success .robot-arms {
          animation: celebrate 0.6s ease-in-out 3;
        }

        .robot-container.success .checkmark-path {
          stroke-dasharray: 50;
          stroke-dashoffset: 50;
          animation: checkmarkDraw 0.5s ease-out forwards;
        }

        .robot-container.success .confetti-1 { animation: confettiFall 1.5s ease-out forwards; animation-delay: 0s; }
        .robot-container.success .confetti-2 { animation: confettiFall 1.5s ease-out forwards; animation-delay: 0.1s; }
        .robot-container.success .confetti-3 { animation: confettiFall 1.5s ease-out forwards; animation-delay: 0.2s; }
        .robot-container.success .confetti-4 { animation: confettiFall 1.5s ease-out forwards; animation-delay: 0.15s; }
        .robot-container.success .confetti-5 { animation: confettiFall 1.5s ease-out forwards; animation-delay: 0.25s; }
        .robot-container.success .confetti-6 { animation: confettiFall 1.5s ease-out forwards; animation-delay: 0.05s; }

        /* ERROR STATE */
        .robot-container.error .robot-head {
          animation: headShake 0.5s ease-in-out 3;
        }

        .robot-container.error .robot-body {
          animation: errorPulse 1.5s ease-in-out infinite;
        }

        .robot-container.error .sweat-drop {
          animation: sweatDrop 1.5s ease-out infinite;
        }

        /* LOADING STATE */
        .robot-container.loading .chest-spinner {
          animation: spin 1s linear infinite;
        }

        .robot-container.loading .robot-body {
          animation: loadingPulse 1.5s ease-in-out infinite;
        }

        .robot-container.loading .eye-bg-left,
        .robot-container.loading .eye-bg-right {
          transition: ry 0.2s ease;
        }

        /* Smooth transitions */
        .pupil-left, .pupil-right {
          transition: r 0.1s ease;
        }

        /* Dark mode adjustments */
        @media (prefers-color-scheme: dark) {
          .robot-svg {
            filter: brightness(1.1);
          }
        }
      `}</style>
    </div>
  );
}
