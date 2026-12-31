// 'use client'

// import { motion, useReducedMotion } from 'motion/react'

// const COLORS = ['#ff4f9a', '#ff9ec7', '#ffc9e1', '#e6337f', '#ffffff', '#ff77ae']

// export function ConfettiBurst() {
//   const reduce = useReducedMotion()
//   if (reduce) return null

//   const pieces = Array.from({ length: 44 }, (_, index) => {
//     const angle = (index / 44) * Math.PI * 2 + (index % 3) * 0.2
//     const distance = 180 + ((index * 53) % 220)
//     return {
//       id: index,
//       x: Math.cos(angle) * distance,
//       y: Math.sin(angle) * distance - 60,
//       rotate: ((index * 97) % 360) - 180,
//       color: COLORS[index % COLORS.length],
//       size: 8 + (index % 4) * 3,
//       delay: (index % 7) * 0.02,
//       round: index % 3 === 0,
//     }
//   })

//   return (
//     <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden" aria-hidden="true">
//       <div className="absolute left-1/2 top-1/3">
//         {pieces.map((piece) => (
//           <motion.span
//             key={piece.id}
//             className="absolute block"
//             style={{
//               width: piece.size,
//               height: piece.round ? piece.size : piece.size * 0.45,
//               borderRadius: piece.round ? '9999px' : '3px',
//               backgroundColor: piece.color,
//               border: piece.color === '#ffffff' ? '1px solid #ffc9e1' : undefined,
//             }}
//             initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
//             animate={{ x: piece.x, y: piece.y + 120, opacity: 0, rotate: piece.rotate, scale: 0.7 }}
//             transition={{ duration: 1.5, delay: piece.delay, ease: [0.16, 1, 0.3, 1] }}
//           />
//         ))}
//       </div>
//     </div>
//   )
// }
