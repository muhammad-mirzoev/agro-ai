// The two guides, drawn in code so they can move: Ata (the elder with a white kalpak, for the farmer)
// and Cholpon (the canal assistant with a tablet, for the manager). Blinking and waving are CSS (styles.css).
const SKIN = '#e9b88f';
const INK = '#2b2118';

function Ata() {
  return (
    <>
      <path d="M26 160C24 120 38 100 70 98c32 2 46 22 44 62z" fill="#2f5d2e" />
      <path d="M70 100v60" stroke="#1d3d1d" strokeWidth="2" />
      <rect x="40" y="126" width="60" height="9" rx="4.5" fill="#d9a441" />
      <circle cx="70" cy="72" r="26" fill={SKIN} />
      <path d="M45 76c3 34 47 34 50 0-8 13-42 13-50 0z" fill="#f4f1e8" />
      <path d="M55 81c6-7 12-3 15-1 3-2 9-6 15 1-6 6-12 4-15 2-3 2-9 4-15-2z" fill="#fff" />
      <g className="eyes"><ellipse cx="60" cy="69" rx="3" ry="3.6" fill={INK} /><ellipse cx="80" cy="69" rx="3" ry="3.6" fill={INK} /></g>
      <path d="M53 62q6-4 12 0M75 62q6-4 12 0" stroke="#f4f1e8" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <circle cx="51" cy="77" r="4" fill="#e58f7a" opacity=".5" /><circle cx="89" cy="77" r="4" fill="#e58f7a" opacity=".5" />
      <path d="M46 54C46 22 58 10 70 10s24 12 24 44c-8-6-40-6-48 0z" fill="#fbfaf4" stroke="#1b1b1b" strokeWidth="2.2" />
      <path d="M43 52c13 7 41 7 54 0l2 10c-15 7-43 7-58 0z" fill="#1b1b1b" />
      <path d="M58 59l4-3 4 3 4-3 4 3 4-3" stroke="#d9a441" strokeWidth="1.7" fill="none" />
      <g className="wave"><path d="M108 120c14-10 18-26 14-34" stroke="#2f5d2e" strokeWidth="14" strokeLinecap="round" fill="none" /><circle cx="122" cy="82" r="8" fill={SKIN} /></g>
    </>
  );
}

function Cholpon() {
  return (
    <>
      <path d="M40 64c-4-40 56-40 60 0v50H88V70H52v44H40z" fill="#2a1d1a" />
      <path d="M26 160c0-38 16-58 44-58s44 20 44 58z" fill="#c8553d" />
      <path d="M57 102l13 20 13-20z" fill="#fff" />
      <circle cx="70" cy="70" r="24" fill="#f0c19a" />
      <path d="M45 66c0-26 50-26 50 0-9-12-41-14-50 0z" fill="#2a1d1a" />
      <g className="eyes"><ellipse cx="60" cy="71" rx="2.8" ry="3.4" fill={INK} /><ellipse cx="80" cy="71" rx="2.8" ry="3.4" fill={INK} /></g>
      <path d="M62 82q8 7 16 0" stroke="#7a2d22" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="53" cy="79" r="4" fill="#e58f7a" opacity=".5" /><circle cx="87" cy="79" r="4" fill="#e58f7a" opacity=".5" />
      <circle cx="46" cy="80" r="2.6" fill="#d9a441" /><circle cx="94" cy="80" r="2.6" fill="#d9a441" />
      <g className="wave" style={{ transformOrigin: '104px 150px' }}>
        <rect x="92" y="106" width="36" height="46" rx="6" fill="#1f3a2a" />
        <rect x="96" y="111" width="28" height="36" rx="3" fill="#d7edb8" />
        <path d="M110 142v-16M110 134c0-6 5-9 10-9 0 6-4 9-10 9zM110 138c0-5-4-7-8-7 0 5 3 7 8 7z" stroke="#2f5d2e" strokeWidth="2" fill="#7bb04a" />
      </g>
    </>
  );
}

export default function Character({ who = 'ata', size = 140, label }) {
  return (
    <svg viewBox="0 0 140 160" width={size} height={(size * 160) / 140} className={`char char-${who}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <g className="char-bob">{who === 'cholpon' ? <Cholpon /> : <Ata />}</g>
    </svg>
  );
}
