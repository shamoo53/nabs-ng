/** Fly a product image from its card to the header cart icon. */
export function flyToCart(imageSrc: string, from: DOMRect) {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const anchor = document.querySelector('[data-cart-anchor]')
  if (!anchor) return
  const target = anchor.getBoundingClientRect()
  if (!target.width) return

  const size = Math.min(Math.max(from.width, 56), 112)
  const startX = from.left + from.width / 2 - size / 2
  const startY = from.top + from.height / 2 - size / 2
  const dx = target.left + target.width / 2 - (startX + size / 2)
  const dy = target.top + target.height / 2 - (startY + size / 2)

  const node = document.createElement('img')
  node.src = imageSrc
  node.alt = ''
  node.setAttribute('aria-hidden', 'true')
  node.style.cssText = [
    'position:fixed',
    `left:${startX}px`,
    `top:${startY}px`,
    `width:${size}px`,
    `height:${size}px`,
    'object-fit:cover',
    'border-radius:9999px',
    'border:3px solid #ff9ec7',
    'box-shadow:0 14px 24px -10px rgba(230,51,127,.7)',
    'pointer-events:none',
    'z-index:80',
    'background:#fff0f6',
  ].join(';')
  document.body.appendChild(node)

  const animation = node.animate(
    [
      { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
      {
        transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(0.72) rotate(-14deg)`,
        opacity: 1,
        offset: 0.55,
      },
      { transform: `translate(${dx}px, ${dy}px) scale(0.18) rotate(10deg)`, opacity: 0.75 },
    ],
    { duration: 720, easing: 'cubic-bezier(.3,.7,.4,1)' },
  )

  let finished = false
  const finish = () => {
    if (finished) return
    finished = true
    node.remove()
    window.dispatchEvent(new CustomEvent('nabs:cart-bump'))
  }
  animation.onfinish = finish
  animation.oncancel = finish
  window.setTimeout(finish, 900)
}
