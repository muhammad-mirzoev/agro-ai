import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import { fmtInt } from '../lib/format';
import Plant from './Plant';

const STAGES = ['seed', 'sprout', 'growing', 'harvest'];
const BADGES = ['firstPlan', 'threeFields', 'diverse', 'rotation', 'waterSaver', 'basins'];
const MAX = { fields: 30, crops: 30, water: 40 };
const RING = 2 * Math.PI * 44;

// Counts up to the number on screen: the score "fills" instead of just appearing.
function useCountUp(target, ms = 900) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf;
    const tick = (now) => {
      const k = Math.min((now - t0) / ms, 1);
      setN(Math.round(target * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return n;
}

// "Harvest path": score, growth stage, badges and the next step. Every number comes from POST /insights.
export default function Insights({ plans }) {
  const { t, lang } = useI18n();
  const [data, setData] = useState(null);
  const slim = plans.map((p) => ({
    input: { plan: p.input.plan, lastCrops: p.input.lastCrops },
    result: { field: { lat: p.result.field.lat, basin: p.result.field.basin }, options: p.result.options.map((o) => ({ waterLeftM3: o.waterLeftM3 })) },
  }));
  const key = JSON.stringify(slim);

  useEffect(() => {
    let current = true;
    api.insights(slim).then((d) => current && setData(d)).catch(() => current && setData(null));
    return () => (current = false);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const score = useCountUp(data?.score ?? 0);
  if (!data) return null;
  const level = STAGES.indexOf(data.stage);
  return (
    <section className="card path-card reveal">
      <div className="path-ring">
        <svg viewBox="0 0 100 100" width="132" height="132" role="img" aria-label={`${data.score}/100`}>
          <circle cx="50" cy="50" r="44" className="ring-bg" />
          <circle cx="50" cy="50" r="44" className="ring-fg" strokeDasharray={RING} strokeDashoffset={RING * (1 - data.score / 100)} transform="rotate(-90 50 50)" />
        </svg>
        <div className="ring-in"><Plant level={level} size={54} /><b>{score}</b></div>
      </div>
      <div className="path-main">
        <span className="eyebrow">{t('insights.title')}</span>
        <h3>{t(`insights.stage.${data.stage}`)}</h3>
        <p className="hint">{t(`insights.next.${data.next}`)}</p>
        <div className="path-meters">
          {Object.entries(MAX).map(([id, max]) => (
            <div key={id} className="path-meter">
              <span>{t(`insights.points.${id}`)}</span>
              <i><u style={{ width: `${(data.points[id] / max) * 100}%` }} /></i>
              <b>{data.points[id]}/{max}</b>
            </div>
          ))}
        </div>
        {data.waterSavedM3 > 0 && <p className="water-left">{t('insights.water', { n: fmtInt(data.waterSavedM3, lang) })}</p>}
        <div className="badges">
          {BADGES.map((b) => <span key={b} className={data.badges.includes(b) ? 'bdg on' : 'bdg'} title={t(`insights.badgeHint.${b}`)}>{t(`insights.badge.${b}`)}</span>)}
        </div>
      </div>
    </section>
  );
}
