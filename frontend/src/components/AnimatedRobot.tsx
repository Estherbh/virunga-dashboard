'use client'

import { useEffect, useState } from 'react'

interface AnimatedRobotProps {
  state?: 'idle' | 'typing' | 'success' | 'error' | 'loading'
  size?: number
}

export default function AnimatedRobot({ state = 'idle', size = 120 }: AnimatedRobotProps) {
  const [currentState, setCurrentState] = useState(state)

  useEffect(() => {
    setCurrentState(state)
  }, [state])

  // Couleurs selon l'état
  const colors = {
    idle: '#00A87D',
    typing: '#3B82F6',
    success: '#10B981',
    error: '#EF4444',
    loading: '#F59E0B'
  }

  const color = colors[currentState]

  return (
    <div className="flex items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="robot-svg"
      >
        {/* Tête du robot */}
        <g className={currentState === 'idle' ? 'animate-bounce-slow' : ''}>
          <rect
            x="60"
            y="40"
            width="80"
            height="80"
            rx="10"
            fill={color}
            opacity="0.2"
          />
          <rect
            x="65"
            y="45"
            width="70"
            height="70"
            rx="8"
            stroke={color}
            strokeWidth="3"
            fill="none"
          />

          {/* Antenne */}
          <line
            x1="100"
            y1="40"
            x2="100"
            y2="25"
            stroke={color}
            strokeWidth="2"
          />
          <circle
            cx="100"
            cy="20"
            r="5"
            fill={color}
            className={currentState === 'loading' ? 'animate-pulse' : ''}
          />

          {/* Yeux */}
          {currentState === 'error' ? (
            <>
              {/* Yeux en X pour erreur */}
              <g>
                <line x1="80" y1="65" x2="90" y2="75" stroke={color} strokeWidth="3" />
                <line x1="90" y1="65" x2="80" y2="75" stroke={color} strokeWidth="3" />
              </g>
              <g>
                <line x1="110" y1="65" x2="120" y2="75" stroke={color} strokeWidth="3" />
                <line x1="120" y1="65" x2="110" y2="75" stroke={color} strokeWidth="3" />
              </g>
            </>
          ) : (
            <>
              {/* Yeux normaux */}
              <circle
                cx="85"
                cy="70"
                r="6"
                fill={color}
                className={currentState === 'typing' ? 'animate-blink' : ''}
              />
              <circle
                cx="115"
                cy="70"
                r="6"
                fill={color}
                className={currentState === 'typing' ? 'animate-blink' : ''}
              />
            </>
          )}

          {/* Bouche */}
          {currentState === 'success' ? (
            // Sourire
            <path
              d="M 80 95 Q 100 105 120 95"
              stroke={color}
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
          ) : currentState === 'error' ? (
            // Bouche triste
            <path
              d="M 80 105 Q 100 95 120 105"
              stroke={color}
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
          ) : (
            // Bouche neutre
            <line
              x1="80"
              y1="100"
              x2="120"
              y2="100"
              stroke={color}
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}
        </g>

        {/* Corps */}
        <rect
          x="70"
          y="130"
          width="60"
          height="50"
          rx="5"
          fill={color}
          opacity="0.1"
        />
        <rect
          x="75"
          y="135"
          width="50"
          height="40"
          rx="4"
          stroke={color}
          strokeWidth="2"
          fill="none"
        />

        {/* Bras gauche */}
        <g className={currentState === 'typing' ? 'animate-wave' : ''}>
          <rect
            x="45"
            y="140"
            width="20"
            height="30"
            rx="3"
            fill={color}
            opacity="0.3"
          />
        </g>

        {/* Bras droit */}
        <g className={currentState === 'typing' ? 'animate-wave-reverse' : ''}>
          <rect
            x="135"
            y="140"
            width="20"
            height="30"
            rx="3"
            fill={color}
            opacity="0.3"
          />
        </g>

        {/* Indicateur de chargement */}
        {currentState === 'loading' && (
          <circle
            cx="100"
            cy="155"
            r="8"
            stroke={color}
            strokeWidth="2"
            fill="none"
            strokeDasharray="15 10"
            className="animate-spin"
          />
        )}
      </svg>

      <style jsx>{`
        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }

        @keyframes blink {
          0%, 90%, 100% {
            opacity: 1;
          }
          95% {
            opacity: 0;
          }
        }

        @keyframes wave {
          0%, 100% {
            transform: rotate(0deg);
            transform-origin: top center;
          }
          50% {
            transform: rotate(-10deg);
            transform-origin: top center;
          }
        }

        @keyframes wave-reverse {
          0%, 100% {
            transform: rotate(0deg);
            transform-origin: top center;
          }
          50% {
            transform: rotate(10deg);
            transform-origin: top center;
          }
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s infinite;
        }

        .animate-blink {
          animation: blink 3s infinite;
        }

        .animate-wave {
          animation: wave 1s infinite;
        }

        .animate-wave-reverse {
          animation: wave-reverse 1s infinite;
        }
      `}</style>
    </div>
  )
}
