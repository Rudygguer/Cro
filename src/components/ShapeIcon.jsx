// Dibujitos de cada figura para el catálogo.
const P = { fill: 'var(--icon-fill)', stroke: 'currentColor', strokeWidth: 2.5, strokeLinejoin: 'round' }

const ICONS = {
  cloud: <path d="M14 46h36a9 9 0 0 0 1-18 13 13 0 0 0-24-6 10 10 0 0 0-14 10 7 7 0 0 0 1 14z" {...P} />,
  moon: <path d="M40 8a24 24 0 1 0 14 40A20 20 0 0 1 40 8z" {...P} />,
  sun: (
    <g>
      {Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; return <polygon key={i} points={`${32 + 18 * Math.cos(a - 0.2)},${32 + 18 * Math.sin(a - 0.2)} ${32 + 28 * Math.cos(a)},${32 + 28 * Math.sin(a)} ${32 + 18 * Math.cos(a + 0.2)},${32 + 18 * Math.sin(a + 0.2)}`} {...P} /> })}
      <circle cx="32" cy="32" r="16" {...P} />
    </g>
  ),
  rainbow: (
    <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
      <path d="M8 48a24 24 0 0 1 48 0" /><path d="M17 48a15 15 0 0 1 30 0" opacity=".7" /><path d="M26 48a6 6 0 0 1 12 0" opacity=".45" />
    </g>
  ),
  fish: <path d="M6 32c8-12 26-14 36-4l12-10v28L42 36C32 46 14 44 6 32z" {...P} />,
  butterfly: (
    <g>
      <path d="M32 30C26 12 8 10 9 24c1 8 10 10 23 8zM32 30c6-18 24-20 23-6-1 8-10 10-23 8z" {...P} />
      <path d="M32 32c-10 0-18 6-15 14 3 6 12 2 15-8zM32 32c10 0 18 6 15 14-3 6-12 2-15-8z" {...P} />
      <rect x="30" y="20" width="4" height="26" rx="2" fill="currentColor" />
    </g>
  ),
  paw: (
    <g>
      <ellipse cx="32" cy="42" rx="14" ry="11" {...P} />
      <ellipse cx="14" cy="28" rx="5" ry="6" {...P} /><ellipse cx="25" cy="18" rx="5" ry="6" {...P} />
      <ellipse cx="39" cy="18" rx="5" ry="6" {...P} /><ellipse cx="50" cy="28" rx="5" ry="6" {...P} />
    </g>
  ),
  apple: (
    <g>
      <path d="M32 18c-8-6-22-2-22 14 0 14 10 24 22 20 12 4 22-6 22-20 0-16-14-20-22-14z" {...P} />
      <path d="M32 18c0-6 2-9 5-11" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <ellipse cx="42" cy="10" rx="6" ry="3" transform="rotate(-25 42 10)" {...P} />
    </g>
  ),
  pumpkin: (
    <g>
      <ellipse cx="22" cy="38" rx="13" ry="16" {...P} /><ellipse cx="42" cy="38" rx="13" ry="16" {...P} /><ellipse cx="32" cy="38" rx="11" ry="17" {...P} />
      <rect x="29" y="12" width="6" height="10" rx="2" {...P} />
    </g>
  ),
  avocado: (
    <g>
      <path d="M32 6c9 0 10 12 16 20 8 12 2 30-16 30S8 38 16 26C22 18 23 6 32 6z" {...P} />
      <circle cx="32" cy="38" r="9" {...P} />
    </g>
  ),
  icecream: (
    <g>
      <polygon points="18,30 46,30 32,58" {...P} />
      <circle cx="32" cy="24" r="15" {...P} />
      <circle cx="32" cy="8" r="4" {...P} />
    </g>
  ),
  cupcake: (
    <g>
      <polygon points="14,36 50,36 45,56 19,56" {...P} />
      <path d="M12 36c0-14 8-22 20-22s20 8 20 22z" {...P} />
      <circle cx="32" cy="11" r="4" {...P} />
    </g>
  ),
  cactus: (
    <g>
      <polygon points="18,42 46,42 42,58 22,58" {...P} />
      <rect x="25" y="10" width="14" height="32" rx="7" {...P} />
      <rect x="13" y="18" width="8" height="16" rx="4" {...P} />
      <rect x="43" y="14" width="8" height="16" rx="4" {...P} />
    </g>
  ),
  granny: (
    <g>
      <rect x="9" y="9" width="46" height="46" rx="3" {...P} />
      <rect x="18" y="18" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6 3" />
      <rect x="27" y="27" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" />
    </g>
  ),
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
  pig: (
    <g>
      <path d="M12 22L10 8l14 8M52 22l2-14-14 8" {...P} />
      <circle cx="32" cy="34" r="22" {...P} />
      <ellipse cx="32" cy="40" rx="9" ry="6" {...P} />
      <circle cx="29" cy="40" r="1.6" fill="currentColor" /><circle cx="35" cy="40" r="1.6" fill="currentColor" />
      <circle cx="24" cy="29" r="2.5" fill="currentColor" /><circle cx="40" cy="29" r="2.5" fill="currentColor" />
    </g>
  ),
  elephant: (
    <g>
      <ellipse cx="10" cy="30" rx="9" ry="13" {...P} /><ellipse cx="54" cy="30" rx="9" ry="13" {...P} />
      <circle cx="32" cy="28" r="20" {...P} />
      <path d="M28 34v16a6 6 0 0 0 10 2" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      <path d="M28 34v16a6 6 0 0 0 10 2" fill="none" stroke="var(--icon-fill)" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="24" cy="26" r="2.5" fill="currentColor" /><circle cx="40" cy="26" r="2.5" fill="currentColor" />
    </g>
  ),
  fox: (
    <g>
      <path d="M10 28L12 4l16 14M54 28L52 4 36 18" {...P} />
      <path d="M8 26c0-10 10-14 24-14s24 4 24 14c0 10-14 22-24 30C22 48 8 36 8 26z" {...P} />
      <path d="M22 40c4 2 6 4 10 14 4-10 6-12 10-14" fill="#fff" stroke="currentColor" strokeWidth="2" />
      <circle cx="32" cy="52" r="2.5" fill="currentColor" />
      <circle cx="22" cy="28" r="2.5" fill="currentColor" /><circle cx="42" cy="28" r="2.5" fill="currentColor" />
    </g>
  ),
  unicorn: (
    <g>
      <path d="M18 20l-2-10 10 6M46 20l2-10-10 6" {...P} />
      <circle cx="32" cy="36" r="20" {...P} />
      <path d="M28 18l4-16 4 16z" fill="#f7e3a1" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M38 18c6-2 12 2 14 8-6-2-10 0-12 4" fill="#e9d5f5" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="32" cy="46" rx="11" ry="7" fill="#fff" stroke="currentColor" strokeWidth="2" />
      <circle cx="24" cy="34" r="2.5" fill="currentColor" /><circle cx="40" cy="34" r="2.5" fill="currentColor" />
    </g>
  ),
  dino: (
    <g>
      <path d="M20 16l4-10 5 8 5-9 4 9 6-7 1 11" {...P} />
      <ellipse cx="32" cy="34" rx="24" ry="20" {...P} />
      <circle cx="22" cy="30" r="2.5" fill="currentColor" /><circle cx="42" cy="30" r="2.5" fill="currentColor" />
      <path d="M22 42c6 4 14 4 20 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  turtle: (
    <g>
      <circle cx="10" cy="34" r="8" {...P} />
      <rect x="16" y="40" width="8" height="12" rx="4" {...P} /><rect x="42" y="40" width="8" height="12" rx="4" {...P} />
      <path d="M14 44c0-18 10-28 22-28s22 10 22 28z" {...P} />
      <path d="M26 30l10-6 10 6v8l-10 6-10-6z" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="8" cy="32" r="2" fill="currentColor" />
    </g>
  ),
  frog: (
    <g>
      <circle cx="18" cy="16" r="9" {...P} /><circle cx="46" cy="16" r="9" {...P} />
      <ellipse cx="32" cy="38" rx="26" ry="20" {...P} />
      <circle cx="18" cy="16" r="3" fill="currentColor" /><circle cx="46" cy="16" r="3" fill="currentColor" />
      <path d="M20 40c6 6 18 6 24 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  octopus: (
    <g>
      <path d="M12 44c-4 4-6 10-2 12M22 46c-2 6-2 10 2 12M32 46v12M42 46c2 6 2 10-2 12M52 44c4 4 6 10 2 12" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M10 44c0-26 8-38 22-38s22 12 22 38z" {...P} />
      <circle cx="24" cy="32" r="2.5" fill="currentColor" /><circle cx="40" cy="32" r="2.5" fill="currentColor" />
      <path d="M28 38c2 2 6 2 8 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  whale: (
    <g>
      <path d="M50 30c2-8 6-14 12-16-2 6-4 8-8 10 4 0 6 2 8 4-6 2-10 2-12 2" {...P} />
      <path d="M4 38c0-14 12-22 26-22 14 0 24 8 24 20S42 54 28 54C14 54 4 50 4 38z" {...P} />
      <path d="M8 44c6 6 30 8 42-2" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="18" cy="34" r="2.5" fill="currentColor" />
      <path d="M26 14c0-4-2-6-4-8M26 14c0-4 2-6 4-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  owl: (
    <g>
      <path d="M12 18L10 4l12 8M52 18l2-14-12 8" {...P} />
      <ellipse cx="32" cy="34" rx="22" ry="26" {...P} />
      <circle cx="23" cy="26" r="8" fill="#fff" stroke="currentColor" strokeWidth="2" /><circle cx="41" cy="26" r="8" fill="#fff" stroke="currentColor" strokeWidth="2" />
      <circle cx="23" cy="26" r="3" fill="currentColor" /><circle cx="41" cy="26" r="3" fill="currentColor" />
      <path d="M29 34h6l-3 5z" fill="#f7b267" stroke="currentColor" strokeWidth="1.5" />
      <path d="M24 46l4 3 4-3 4 3 4-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </g>
  ),
  hat: (
    <g>
      <path d="M10 48L36 10l18 38z" {...P} />
      <rect x="6" y="46" width="52" height="8" rx="4" {...P} />
      <circle cx="36" cy="10" r="6" fill="#fff" stroke="currentColor" strokeWidth="2" />
    </g>
  ),
  scarf: (
    <g>
      <rect x="8" y="16" width="48" height="12" rx="6" {...P} />
      <rect x="34" y="24" width="12" height="30" rx="3" transform="rotate(-10 40 24)" {...P} />
      <path d="M36 54v6M40 54v6M44 53v6" stroke="currentColor" strokeWidth="2" />
    </g>
  ),
  shell: (
    <g>
      <path d="M6 46c0-20 12-32 26-32s26 12 26 32z" {...P} />
      <path d="M22 32l10-7 10 7v9l-10 5-10-5z" fill="none" stroke="currentColor" strokeWidth="2" />
    </g>
  ),
  shoe: <path d="M10 22h20v14c8 0 22 2 24 10v4H10z" {...P} />,
  trunk: <path d="M22 8h16v30a8 8 0 0 0 14 4l4 6a16 16 0 0 1-34-6z" {...P} />,
  antennae: (
    <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M26 56C24 36 20 22 12 14M38 56c2-20 6-34 14-42" />
      <circle cx="12" cy="12" r="6" fill="var(--icon-fill)" /><circle cx="52" cy="12" r="6" fill="var(--icon-fill)" />
    </g>
  ),
  spikes: <path d="M4 50l8-26 8 26 8-34 8 34 8-26 8 26z" {...P} />,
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
