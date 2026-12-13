import { useEffect, useState } from 'react';

// Dawn, day, dusk or night by the visitor's own clock: the sky, sun and fields change with it.
const phaseNow = () => {
  const h = new Date().getHours();
  return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night';
};
const WEDGES = Array.from({ length: 18 }, (_, i) => i - 9);
const TUFTS = Array.from({ length: 15 }, (_, i) => 40 + i * 80);
const peak = (x, y) => `${x},${y} ${x - 28},${y + 38} ${x - 10},${y + 28} ${x + 2},${y + 44} ${x + 18},${y + 26} ${x + 30},${y + 40}`;

// The big animated field under the title: mountains with snow, rows of crops, drifting clouds, swaying plants.
export default function Landscape({ compact = false }) {
  const [phase, setPhase] = useState(phaseNow());
  useEffect(() => {
    const id = setInterval(() => setPhase(phaseNow()), 60000);
    return () => clearInterval(id);
  }, []);
  const look = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    e.currentTarget.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  return (
    <div className={compact ? 'land land-compact' : 'land'} data-phase={phase} onMouseMove={look} aria-hidden="true">
      <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: 'var(--sky1)' }} /><stop offset="1" style={{ stopColor: 'var(--sky2)' }} /></linearGradient>
          <radialGradient id="halo"><stop offset="0" style={{ stopColor: 'var(--sun)', stopOpacity: 0.85 }} /><stop offset="1" style={{ stopColor: 'var(--sun)', stopOpacity: 0 }} /></radialGradient>
        </defs>
        <rect width="1200" height="460" fill="url(#sky)" />
        <g className="stars">{[[120, 60], [300, 110], [520, 50], [760, 90], [1010, 40], [1120, 120], [640, 140]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.8" fill="#fff" className="star" />)}</g>
        <g className="l-sun"><circle cx="880" cy="150" r="120" fill="url(#halo)" className="halo" /><circle cx="880" cy="150" r="44" style={{ fill: 'var(--sun)' }} /></g>
        <g className="cloud c1"><ellipse cx="200" cy="110" rx="60" ry="18" /><ellipse cx="240" cy="98" rx="40" ry="16" /><ellipse cx="160" cy="100" rx="34" ry="13" /></g>
        <g className="cloud c2"><ellipse cx="620" cy="70" rx="70" ry="20" /><ellipse cx="665" cy="58" rx="42" ry="16" /></g>
        <g className="cloud c3"><ellipse cx="1000" cy="200" rx="50" ry="14" /><ellipse cx="1035" cy="190" rx="30" ry="12" /></g>
        <g className="l-far">
          <polygon points="0,310 120,210 210,262 340,150 470,272 560,232 700,120 820,252 930,190 1050,262 1200,200 1200,340 0,340" style={{ fill: 'var(--m1)' }} />
          <polygon points={peak(340, 150)} className="snow" /><polygon points={peak(700, 120)} className="snow" /><polygon points={peak(120, 210)} className="snow" />
        </g>
        <g className="l-mid"><path d="M-40 330Q200 262 430 312T820 304T1240 292V470H-40z" style={{ fill: 'var(--m2)' }} /></g>
        <g className="l-field">
          {WEDGES.map((i) => <polygon key={i} points={`600,306 ${600 + i * 130},470 ${600 + (i + 1) * 130},470`} style={{ fill: i % 2 ? 'var(--row1)' : 'var(--row2)' }} />)}
        </g>
        <g className="tree t1"><ellipse cx="90" cy="290" rx="16" ry="70" /><rect x="87" y="340" width="6" height="40" /></g>
        <g className="tree t2"><ellipse cx="128" cy="300" rx="13" ry="58" /><rect x="125" y="344" width="5" height="34" /></g>
        <g className="tree t1"><ellipse cx="1090" cy="296" rx="15" ry="64" /><rect x="1087" y="342" width="6" height="38" /></g>
        <g className="l-near">
          {TUFTS.map((x, i) => (
            <g key={x} className="tuft" style={{ animationDelay: `${(i % 5) * -0.7}s` }} transform={`translate(${x} ${448 + (i % 3) * 6})`}>
              <path d="M0 0q-4-16-12-26M0 0q0-22 2-32M0 0q4-16 12-26" />
            </g>
          ))}
        </g>
        <path className="bird b1" d="M0 0q8-8 16 0q8-8 16 0" /><path className="bird b2" d="M0 0q6-6 12 0q6-6 12 0" />
      </svg>
    </div>
  );
}
