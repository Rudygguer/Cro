// Dibujitos de cada figura para el catálogo.
const P = { fill: 'var(--icon-fill)', stroke: 'currentColor', strokeWidth: 2.5, strokeLinejoin: 'round' }

const ICONS = {
  circle: <circle cx="32" cy="32" r="22" {...P} />,
  hexagon: <polygon points="32,9 52,20.5 52,43.5 32,55 12,43.5 12,20.5" {...P} />,
  oval: <ellipse cx="32" cy="32" rx="25" ry="14" {...P} />,
  square: <rect x="12" y="12" width="40" height="40" rx="3" {...P} />,
  rect: <rect x="8" y="17" width="48" height="30" rx="3" {...P} />,
  triangle: <polygon points="32,10 55,52 9,52" {...P} />,
  star: <polygon points="32,7 39,24 57,24 43,35 48,53 32,42 16,53 21,35 7,24 25,24" {...P} />,
  sphere: (
    <g>
      <circle cx="32" cy="32" r="22" {...P} />
      <ellipse cx="32" cy="32" rx="22" ry="7" fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".6" />
    </g>
  ),
  egg: <path d="M32 8c12 0 20 18 20 30a20 20 0 0 1-40 0C12 26 20 8 32 8z" {...P} />,
  tube: (
    <g>
      <path d="M20 14h24v36a12 5 0 0 1-24 0z" {...P} />
      <ellipse cx="32" cy="14" rx="12" ry="5" {...P} />
    </g>
  ),
  capsule: <rect x="8" y="20" width="48" height="24" rx="12" {...P} />,
  cone: (
    <g>
      <path d="M32 8L50 48a18 6 0 0 1-36 0z" {...P} />
    </g>
  ),
  dome: (
    <g>
      <path d="M10 42a22 22 0 0 1 44 0z" {...P} />
      <ellipse cx="32" cy="42" rx="22" ry="5" {...P} />
    </g>
  ),
  drop: <path d="M32 7C40 22 50 32 50 41a18 18 0 0 1-36 0c0-9 10-19 18-34z" {...P} />,
  body: <path d="M24 10h16c2 10 14 20 14 34 0 8-10 10-22 10S10 52 10 44c0-14 12-24 14-34z" {...P} />,
  cube: (
    <g>
      <polygon points="32,8 54,19 54,45 32,56 10,45 10,19" {...P} />
      <path d="M10 19l22 11 22-11M32 30v26" fill="none" stroke="currentColor" strokeWidth="2" />
    </g>
  ),
  heart: <path d="M32 54C14 42 8 32 8 23a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 9-6 19-24 31z" {...P} />,
  leaf: (
    <g>
      <path d="M32 6C46 18 50 38 32 58 14 38 18 18 32 6z" {...P} />
      <path d="M32 12v44" stroke="currentColor" strokeWidth="1.5" opacity=".6" />
    </g>
  ),
  petal: <path d="M32 58C22 48 14 34 16 22a16 16 0 0 1 32 0c2 12-6 26-16 36z" {...P} />,
  flower: (
    <g>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="32" cy="17" rx="9" ry="12" transform={`rotate(${a} 32 32)`} {...P} />
      ))}
      <circle cx="32" cy="32" r="8" fill="var(--vino)" stroke="currentColor" strokeWidth="2" />
    </g>
  ),
  donut: (
    <g>
      <circle cx="32" cy="32" r="23" {...P} />
      <circle cx="32" cy="32" r="8" fill="#fff" stroke="currentColor" strokeWidth="2.5" />
    </g>
  ),
  bear: (
    <g>
      <circle cx="16" cy="16" r="8" {...P} />
      <circle cx="48" cy="16" r="8" {...P} />
      <circle cx="32" cy="34" r="22" {...P} />
      <ellipse cx="32" cy="42" rx="9" ry="7" fill="#fff" stroke="currentColor" strokeWidth="2" />
      <circle cx="24" cy="30" r="2.5" fill="currentColor" /><circle cx="40" cy="30" r="2.5" fill="currentColor" />
      <circle cx="32" cy="40" r="2.5" fill="currentColor" />
    </g>
  ),
  cat: (
    <g>
      <path d="M12 26L14 6l14 12M52 26L50 6 36 18" {...P} />
      <circle cx="32" cy="36" r="22" {...P} />
      <circle cx="24" cy="34" r="2.5" fill="currentColor" /><circle cx="40" cy="34" r="2.5" fill="currentColor" />
      <path d="M29 42l3 2 3-2" fill="none" stroke="currentColor" strokeWidth="2" />
    </g>
  ),
  bunny: (
    <g>
      <rect x="17" y="2" width="10" height="28" rx="5" {...P} />
      <rect x="37" y="2" width="10" height="28" rx="5" {...P} />
      <circle cx="32" cy="40" r="20" {...P} />
      <circle cx="25" cy="38" r="2.5" fill="currentColor" /><circle cx="39" cy="38" r="2.5" fill="currentColor" />
      <circle cx="32" cy="45" r="2" fill="var(--vino)" />
    </g>
  ),
  chick: (
    <g>
      <path d="M32 6c14 0 22 16 22 30a22 22 0 0 1-44 0C10 22 18 6 32 6z" {...P} />
      <path d="M28 30l4 5 4-5z" fill="var(--vino)" />
      <circle cx="25" cy="24" r="2.5" fill="currentColor" /><circle cx="39" cy="24" r="2.5" fill="currentColor" />
      <path d="M10 40c-4 0-6-4-4-8M54 40c4 0 6-4 4-8" fill="none" stroke="currentColor" strokeWidth="2.5" />
    </g>
  ),
  doll: (
    <g>
      <circle cx="32" cy="18" r="13" {...P} />
      <path d="M22 32h20l4 24H18z" {...P} />
      <circle cx="27" cy="18" r="2" fill="currentColor" /><circle cx="37" cy="18" r="2" fill="currentColor" />
      <path d="M19 14c4-10 22-10 26 0" fill="none" stroke="var(--vino)" strokeWidth="4" />
    </g>
  ),
  half: <path d="M8 44a24 24 0 0 1 48 0z" {...P} />,
  ring: <path fillRule="evenodd" d="M32 9a23 23 0 1 1 0 46a23 23 0 1 1 0-46zm0 13a10 10 0 1 0 0 20a10 10 0 1 0 0-20z" {...P} />,
  diamond: <polygon points="32,6 52,32 32,58 12,32" {...P} />,
  pear: (
    <g>
      <path d="M32 14c6 0 8 8 9 14 1 5 11 9 11 18a20 15 0 0 1-40 0c0-9 10-13 11-18 1-6 3-14 9-14z" {...P} />
      <path d="M32 14V7M33 10c4-4 9-3 11-1-4 3-8 3-11 1z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  ),
  mushroom: (
    <g>
      <path d="M8 32a24 20 0 0 1 48 0z" {...P} />
      <path d="M25 32h14l2 20H23z" {...P} />
      <circle cx="22" cy="23" r="3" fill="currentColor" opacity=".4" /><circle cx="38" cy="20" r="3" fill="currentColor" opacity=".4" />
    </g>
  ),
  strawberry: (
    <g>
      <path d="M32 58C18 48 12 36 13 26c1-6 8-8 19-8s18 2 19 8c1 10-5 22-19 32z" {...P} />
      <path d="M20 18l6-6 6 5 6-5 6 6-12 4z" fill="var(--vino-claro)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="26" cy="30" r="1.5" fill="currentColor" /><circle cx="38" cy="30" r="1.5" fill="currentColor" /><circle cx="32" cy="40" r="1.5" fill="currentColor" />
    </g>
  ),
  carrot: (
    <g>
      <path d="M22 22l20 0-10 36z" {...P} />
      <path d="M32 21c-2-8-8-12-12-12M32 21c0-8 0-12 0-14M32 21c2-8 8-12 12-12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  ),
  pillow: <path d="M10 14c8 3 36 3 44 0-3 8-3 28 0 36-8-3-36-3-44 0 3-8 3-28 0-36z" {...P} />,
  dog: (
    <g>
      <circle cx="32" cy="34" r="19" {...P} />
      <path d="M15 22c-6 4-7 16-3 20 4-2 6-10 6-14zM49 22c6 4 7 16 3 20-4-2-6-10-6-14z" {...P} />
      <ellipse cx="32" cy="42" rx="8" ry="6" fill="#fff" stroke="currentColor" strokeWidth="2" />
      <circle cx="25" cy="31" r="2" fill="currentColor" /><circle cx="39" cy="31" r="2" fill="currentColor" /><ellipse cx="32" cy="40" rx="3" ry="2" fill="currentColor" />
    </g>
  ),
  mouse: (
    <g>
      <circle cx="15" cy="20" r="10" {...P} /><circle cx="49" cy="20" r="10" {...P} />
      <ellipse cx="32" cy="36" rx="17" ry="18" {...P} />
      <circle cx="26" cy="34" r="2" fill="currentColor" /><circle cx="38" cy="34" r="2" fill="currentColor" /><circle cx="32" cy="42" r="2" fill="var(--vino)" />
    </g>
  ),
  penguin: (
    <g>
      <path d="M32 6c12 0 18 14 18 28s-6 24-18 24-18-10-18-24S20 6 32 6z" {...P} />
      <ellipse cx="32" cy="40" rx="10" ry="14" fill="#fff" stroke="currentColor" strokeWidth="2" />
      <circle cx="27" cy="20" r="2" fill="currentColor" /><circle cx="37" cy="20" r="2" fill="currentColor" />
      <path d="M29 25h6l-3 4z" fill="var(--vino)" />
    </g>
  ),
  grid: (
    <g>
      <rect x="10" y="10" width="44" height="44" rx="3" {...P} />
      <path d="M21 10v44M32 10v44M43 10v44M10 21h44M10 32h44M10 43h44" stroke="currentColor" strokeWidth="1.2" opacity=".6" />
      <rect x="21" y="21" width="11" height="11" fill="currentColor" />
      <rect x="32" y="32" width="11" height="11" fill="currentColor" />
    </g>
  ),
}

export default function ShapeIcon({ name, size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shape-icon">
      {ICONS[name] || ICONS.circle}
    </svg>
  )
}
