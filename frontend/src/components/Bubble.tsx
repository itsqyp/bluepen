
import { motion } from 'framer-motion'

const bubbles = Array.from({ length: 38 }, (_, i) => ({
  id: i,
  size: 8 + Math.random() * 38,
  left: Math.random() * 100,
  top: Math.random() * 100,
  duration: 8 + Math.random() * 15,
  delay: Math.random() * 8,
  drift: 15 + Math.random() * 35,
}))

const stars = Array.from({ length: 45 }, (_, i) => ({
  id: i,
  left: Math.random() * 100,
  top: Math.random() * 100,
  size: 1 + Math.random() * 2.5,
  duration: 1.5 + Math.random() * 4,
  delay: Math.random() * 5,
}))

const particles = Array.from({ length: 35 }, (_, i) => ({
  id: i,
  left: Math.random() * 100,
  top: Math.random() * 100,
  size: 2 + Math.random() * 4,
  duration: 7 + Math.random() * 12,
}))

function Bubble() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">

      {/* Deep galaxy background */}
      <div className="absolute inset-0 bg-[#030513]" />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_25%,rgba(49,35,130,0.35),transparent_45%),radial-gradient(ellipse_at_80%_70%,rgba(30,45,125,0.3),transparent_45%)]" />

      {/* Soft galaxy clouds */}
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full blur-[130px] bg-indigo-700/20"
        animate={{
          x: [0, 100, -40, 0],
          y: [0, -60, 50, 0],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ left: '-15%', top: '10%' }}
      />

      <motion.div
        className="absolute w-[450px] h-[450px] rounded-full blur-[130px] bg-purple-700/20"
        animate={{
          x: [0, -80, 50, 0],
          y: [0, 60, -40, 0],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ right: '-10%', bottom: '0%' }}
      />

      {/* Floating glowing bubbles */}
      {bubbles.map((bubble) => (
        <motion.div
          key={bubble.id}
          className="absolute rounded-full"
          style={{
            width: bubble.size,
            height: bubble.size,
            left: `${bubble.left}%`,
            top: `${bubble.top}%`,
            background:
              'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.22), rgba(129,90,255,0.10) 35%, rgba(49,80,210,0.06) 70%, transparent)',
            border: '1px solid rgba(171,150,255,0.28)',
            boxShadow:
              'inset 0 0 12px rgba(164,130,255,0.18), 0 0 15px rgba(111,75,255,0.16)',
          }}
          animate={{
            y: [0, -bubble.drift, 0, bubble.drift * 0.5, 0],
            x: [0, 15, -12, 8, 0],
            scale: [1, 1.08, 0.96, 1],
            opacity: [0.35, 0.8, 0.5, 0.75, 0.35],
          }}
          transition={{
            duration: bubble.duration,
            delay: bubble.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Fewer twinkling stars */}
      {stars.map((star) => (
        <motion.div
          key={star.id}
          className="absolute rounded-full bg-white"
          style={{
            width: star.size,
            height: star.size,
            left: `${star.left}%`,
            top: `${star.top}%`,
            boxShadow: '0 0 7px 2px rgba(190,175,255,0.7)',
          }}
          animate={{
            opacity: [0.15, 1, 0.25, 0.9, 0.15],
            scale: [0.7, 1.5, 0.8, 1.3, 0.7],
          }}
          transition={{
            duration: star.duration,
            delay: star.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Drifting purple particles */}
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full bg-violet-300"
          style={{
            width: particle.size,
            height: particle.size,
            left: `${particle.left}%`,
            top: `${particle.top}%`,
            boxShadow: '0 0 12px 3px rgba(167,139,250,0.55)',
          }}
          animate={{
            y: [0, -45, -90, 0],
            x: [0, 20, -15, 0],
            opacity: [0, 0.9, 0.4, 0],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

    </div>
  )
}

export default Bubble
