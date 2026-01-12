'use client'

interface SpotlightLoaderProps {
  text?: string
  size?: number
}

export default function SpotlightLoader({ text = 'LOADING', size = 180 }: SpotlightLoaderProps) {
  const letters = text.split('')

  return (
    <>
      <style jsx>{`
        @keyframes loader-rotate {
          0% {
            transform: rotate(90deg);
            box-shadow:
              0 10px 20px 0 #fff inset,
              0 20px 30px 0 #ad5fff inset,
              0 60px 60px 0 #471eec inset;
          }
          50% {
            transform: rotate(270deg);
            box-shadow:
              0 10px 20px 0 #fff inset,
              0 20px 10px 0 #d60a47 inset,
              0 40px 60px 0 #311e80 inset;
          }
          100% {
            transform: rotate(450deg);
            box-shadow:
              0 10px 20px 0 #fff inset,
              0 20px 30px 0 #ad5fff inset,
              0 60px 60px 0 #471eec inset;
          }
        }

        @keyframes loader-letter-anim {
          0%,
          100% {
            opacity: 0.4;
            transform: translateY(0);
          }
          20% {
            opacity: 1;
            transform: scale(1.15);
          }
          40% {
            opacity: 0.7;
            transform: translateY(0);
          }
        }
      `}</style>

      <div
        className="relative flex items-center justify-center"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          fontFamily: "'Inter', sans-serif",
          fontSize: '1.2em',
          fontWeight: 300,
          color: 'white',
          borderRadius: '50%',
          backgroundColor: 'transparent',
          userSelect: 'none'
        }}
      >
        {/* Rotating spotlight */}
        <div
          className="absolute top-0 left-0 w-full rounded-full"
          style={{
            aspectRatio: '1 / 1',
            backgroundColor: 'transparent',
            animation: 'loader-rotate 2s linear infinite',
            zIndex: 0
          }}
        />

        {/* Animated letters */}
        <div className="relative z-10 flex gap-0.5">
          {letters.map((letter, index) => (
            <span
              key={index}
              className="inline-block rounded-full"
              style={{
                opacity: 0.4,
                transform: 'translateY(0)',
                animation: 'loader-letter-anim 2s infinite',
                animationDelay: `${index * 0.1}s`,
                zIndex: 1,
                border: 'none'
              }}
            >
              {letter}
            </span>
          ))}
        </div>
      </div>
    </>
  )
}
