// A plant that grows with progress: level 0 seed · 1 shoot · 2 young plant · 3 wheat with a golden ear.
export default function Plant({ level = 0, size = 84 }) {
  const top = [66, 50, 34, 20][level];
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} className="plant" aria-hidden="true">
      <ellipse cx="40" cy="72" rx="30" ry="7" fill="#7a5436" />
      <ellipse cx="40" cy="70" rx="24" ry="5" fill="#946a46" />
      {level === 0 && <ellipse cx="40" cy="66" rx="4" ry="3" fill="#d9a441" className="seed" />}
      {level > 0 && (
        <g key={level} className="plant-grow">
          <path d={`M40 70V${top}`} stroke="#3f7a2e" strokeWidth="3.4" strokeLinecap="round" />
          <path d={`M40 ${top + 12}c-12 0-14-8-14-12 9 0 14 4 14 12z`} fill="#6fae3e" />
          <path d={`M40 ${top + 12}c12 0 14-8 14-12-9 0-14 4-14 12z`} fill="#8bc34a" />
          {level > 1 && <path d={`M40 ${top + 26}c-14 0-17-9-17-14 11 0 17 5 17 14zM40 ${top + 26}c14 0 17-9 17-14-11 0-17 5-17 14z`} fill="#5f9a35" />}
          {level > 2 && (
            <g className="ear">
              {[0, 1, 2].map((i) => (
                <g key={i}><ellipse cx="36" cy={top - 2 + i * 6} rx="4.2" ry="2.4" transform={`rotate(-35 36 ${top - 2 + i * 6})`} fill="#e3b24f" /><ellipse cx="44" cy={top - 2 + i * 6} rx="4.2" ry="2.4" transform={`rotate(35 44 ${top - 2 + i * 6})`} fill="#e3b24f" /></g>
              ))}
              <ellipse cx="40" cy={top - 8} rx="2.6" ry="4.4" fill="#e3b24f" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
}
