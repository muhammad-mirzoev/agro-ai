import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import { load, save } from '../lib/storage';
import { fmtDec, fmtInt } from '../lib/format';
import { CropIcon } from '../components/Art';
import Guide from '../components/Guide';
import Icon from '../components/Icon';

const PRICED = ['wheat', 'barley', 'maize', 'beans', 'potato', 'sugarbeet', 'safflower'];
const KINDS = ['tractor', 'seeder', 'sprayer', 'combine', 'truck'];
const CATS = ['seeds', 'fertilizer', 'protection', 'feed', 'parts', 'drip'];
const SECTIONS = ['rent', 'buy', 'prices', 'goods', 'profit', 'support', 'school', 'mine'];
const LESSONS = ['l1', 'l2', 'l3', 'l4'];
const COST_GROUPS = ['seeds', 'fertilizer', 'protection', 'machinery', 'labour'];

function useFetch(fn, deps) {
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    let on = true;
    setState((s) => ({ ...s, loading: true }));
    fn().then((data) => on && setState({ data })).catch((e) => on && setState({ error: e.code }));
    return () => (on = false);
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return state;
}

function useDebounced(value, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => { const id = setTimeout(() => setV(value), ms); return () => clearTimeout(id); }, [value, ms]);
  return v;
}

const num = (v) => (Number(v) > 0 ? Number(v) : null);

function NumberField({ label, value, setValue, step = 1 }) {
  return (
    <label className="field-label mk-num">
      {label}
      <input className="input" type="number" min="0" step={step} inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} />
    </label>
  );
}

function CropPick({ value, setValue }) {
  const { t } = useI18n();
  return (
    <div className="chips tiles mk-crops">
      {PRICED.map((id) => (
        <button key={id} className={value === id ? 'chip on' : 'chip'} onClick={() => setValue(id)} aria-pressed={value === id}>
          <span className="chip-icon"><CropIcon id={id} size={30} /></span><span>{t(`crops.${id}`)}</span>
        </button>
      ))}
    </div>
  );
}

const Wait = ({ state }) => (state.loading && !state.data ? <p className="hint">…</p> : state.error ? <p className="error">{state.error}</p> : null);

function Heart({ on, onClick }) {
  const { t } = useI18n();
  return <button className={on ? 'heart on' : 'heart'} onClick={onClick} aria-pressed={on} aria-label={t('market.fav')} title={t('market.fav')}><Icon name="heart" size={18} /></button>;
}

// ---- 1. Rent machines
function Rent({ basin, ha, setHa, kind0, ctx }) {
  const { t, lang } = useI18n();
  const [kind, setKind] = useState(kind0 || '');
  const area = useDebounced(ha);
  const q = useFetch(() => api.machines({ basin, kind, ha: num(area) }), [basin, kind, area]);
  return (
    <>
      <div className="mk-toolbar">
        <NumberField label={t('market.area')} value={ha} setValue={setHa} step="0.5" />
        <div className="chips">
          {['', ...KINDS].map((k) => (
            <button key={k} className={kind === k ? 'chip on' : 'chip'} onClick={() => setKind(k)}>
              {k && <Icon name={k} size={16} />}{t(k ? `market.kinds.${k}` : 'market.all')}
            </button>
          ))}
        </div>
      </div>
      <Wait state={q} />
      <div className="mk-grid">
        {(q.data?.machines ?? []).map((m) => (
          <article key={m.id} className="mk-card">
            <Heart on={ctx.favs.includes(m.id)} onClick={() => ctx.toggleFav(m.id)} />
            <span className="mk-ico"><Icon name={m.kind} size={26} /></span>
            <div className="mk-main">
              <b>{m.model}</b>
              <span className="hint">{t(`basins.${m.basin}`)} · {t(m.operator ? 'market.operator' : 'market.noOperator')}</span>
              {m.basin === basin && <span className="tag green">{t('market.near')}</span>}
            </div>
            <div className="mk-price">
              <b>{fmtInt(m.somPerDay, lang)} <small>{t('market.som')}</small></b><small>{t('market.perDay')}</small>
              {m.quote && <em>{t('market.rentTotal', { sum: fmtInt(m.quote.totalSom, lang), days: m.quote.days })}</em>}
            </div>
            <button className="btn small primary" onClick={() => ctx.addRequest({ type: 'rent', title: m.model, detail: m.quote ? t('market.rentTotal', { sum: fmtInt(m.quote.totalSom, lang), days: m.quote.days }) : '' })}>{t('market.request')}</button>
          </article>
        ))}
      </div>
    </>
  );
}

// ---- 2. Sell a batch of grain
function Buy({ basin, crop0, ctx }) {
  const { t, lang } = useI18n();
  const [crop, setCrop] = useState(PRICED.includes(crop0) ? crop0 : 'wheat');
  const [tons, setTons] = useState('10');
  const lot = useDebounced(tons);
  const q = useFetch(() => api.buyers(crop, num(lot) || 1, basin), [crop, lot, basin]);
  const d = q.data;
  return (
    <>
      <CropPick value={crop} setValue={setCrop} />
      <NumberField label={t('market.tons')} value={tons} setValue={setTons} step="0.5" />
      <Wait state={q} />
      {d && d.market && <p className="mk-band">{t('market.marketNow', { lo: fmtDec(d.market.somKg[0], 1, lang), hi: fmtDec(d.market.somKg[1], 1, lang) })} <small>{d.market.date}</small></p>}
      {d && !d.priceKnown && <p className="verdict-note">{t('market.noPrice')}</p>}
      <div className="mk-grid">
        {(d?.offers ?? []).map((o) => (
          <article key={o.id} className={o.id === d.bestId ? 'mk-card best' : 'mk-card'}>
            {o.id === d.bestId && <span className="ribbon">{t('market.best')}</span>}
            <span className="mk-ico gold"><Icon name="buy" size={26} /></span>
            <div className="mk-main">
              <b>{o.name}</b>
              <span className="hint">{t(`market.types.${o.type}`)} · {t(`basins.${o.basin}`)}</span>
              <span className="hint">{t('market.pay', { n: o.payDays })}{o.pickup ? ` · ${t('market.pickup')}` : ''}</span>
              {!o.enough && <span className="tag warn">{t('market.tooSmall', { n: o.minTons })}</span>}
            </div>
            <div className="mk-price">
              <b>{fmtDec(o.somKg[0], 1, lang)}–{fmtDec(o.somKg[1], 1, lang)} <small>{t('market.somKg')}</small></b>
              <em>{t('market.income', { lo: fmtInt(o.incomeSom[0], lang), hi: fmtInt(o.incomeSom[1], lang) })}</em>
            </div>
            <button className="btn small primary" disabled={!o.enough} onClick={() => ctx.addRequest({ type: 'sell', title: `${t(`crops.${crop}`)} · ${tons} ${t('units.t')}`, detail: o.name })}>{t('market.offer')}</button>
          </article>
        ))}
      </div>
    </>
  );
}

// ---- 3. Price monitor
function Prices() {
  const { t, lang } = useI18n();
  const q = useFetch(() => api.prices(), []);
  const entries = Object.entries(q.data?.prices ?? {});
  return (
    <>
      <Wait state={q} />
      <div className="mk-grid cols">
        {entries.map(([id, p]) => (
          <article key={id} className="mk-card price" title={p.source}>
            <span className="chip-icon"><CropIcon id={id} size={40} /></span>
            <b>{t(`crops.${id}`)}</b>
            <strong className="big-price">{fmtDec(p.price_som_kg[0], 1, lang)}{p.price_som_kg[0] !== p.price_som_kg[1] ? `–${fmtDec(p.price_som_kg[1], 1, lang)}` : ''} <small>{t('market.somKg')}</small></strong>
            <span className="hint">{t('market.yield', { lo: fmtDec(p.yield_t_ha[0], 1, lang), hi: fmtDec(p.yield_t_ha[1], 1, lang) })}</span>
            <span className="hint">{t('market.asOf', { date: p.date })} · {p.region === 'kyrgyzstan' ? t('market.country') : t(`basins.${p.region}`)}</span>
          </article>
        ))}
      </div>
    </>
  );
}

// ---- 4. Goods
function Goods({ basin, ctx }) {
  const { t, lang } = useI18n();
  const [cat, setCat] = useState('seeds');
  const q = useFetch(() => api.goods({ cat, basin }), [cat, basin]);
  return (
    <>
      <div className="mk-tiles small">
        {CATS.map((c) => <button key={c} className={cat === c ? 'mk-tile on' : 'mk-tile'} onClick={() => setCat(c)}><Icon name={c === 'drip' ? 'care' : 'goods'} size={22} /><span>{t(`market.cats.${c}`)}</span></button>)}
      </div>
      <Wait state={q} />
      <div className="mk-grid">
        {(q.data?.goods ?? []).map((g) => (
          <article key={g.id} className="mk-card">
            <Heart on={ctx.favs.includes(g.id)} onClick={() => ctx.toggleFav(g.id)} />
            <span className="mk-ico green"><Icon name="goods" size={26} /></span>
            <div className="mk-main">
              <b>{g.brand}</b>
              <span className="hint">{t(`market.cats.${g.cat}`)}{g.crop ? ` · ${t(`crops.${g.crop}`)}` : ''} · {t(`basins.${g.basin}`)}</span>
            </div>
            <div className="mk-price"><b>{fmtInt(g.somPerUnit, lang)} <small>{t('market.som')}</small></b><small>/ {t(`market.units.${g.unit}`)}</small></div>
            <button className="btn small primary" onClick={() => ctx.addRequest({ type: 'order', title: g.brand, detail: `${fmtInt(g.somPerUnit, lang)} ${t('market.som')} / ${t(`market.units.${g.unit}`)}` })}>{t('market.order')}</button>
          </article>
        ))}
      </div>
    </>
  );
}

// ---- 5. Profit calculator
function Profit({ crop0, ha, setHa }) {
  const { t, lang } = useI18n();
  const [crop, setCrop] = useState(PRICED.includes(crop0) ? crop0 : 'wheat');
  const area = useDebounced(ha);
  const q = useFetch(() => api.profit(crop, num(area) || 1), [crop, area]);
  const d = q.data;
  const money = (n) => `${n < 0 ? '−' : ''}${fmtInt(Math.abs(n), lang)} ${t('market.som')}`;
  return (
    <>
      <CropPick value={crop} setValue={setCrop} />
      <NumberField label={t('market.area')} value={ha} setValue={setHa} step="0.5" />
      <Wait state={q} />
      {d?.priceKnown && (
        <div className="profit">
          <div className="profit-bars">
            <div><span className="label">{t('market.revenue')}</span><div className="pbar rev"><i style={{ width: '100%' }} /></div><b>{money(d.revenueSom[0])} – {money(d.revenueSom[1])}</b></div>
            <div><span className="label">{t('market.costs')}</span>
              <div className="pbar cost">{COST_GROUPS.map((g, i) => <i key={g} className={`g${i}`} style={{ width: `${(d.costsSom[g] / d.costTotalSom) * 100}%` }} title={t(`market.groups.${g}`)} />)}</div>
              <b>{money(d.costTotalSom)}</b></div>
          </div>
          <ul className="legend">{COST_GROUPS.map((g, i) => <li key={g}><span className={`swatch g${i}`} />{t(`market.groups.${g}`)} · {money(d.costsSom[g])}</li>)}</ul>
          <div className="profit-result">
            <div className={d.marginSom[0] < 0 ? 'neg' : 'pos'}><small>{t('market.margin')}</small><b>{money(d.marginSom[0])} … {money(d.marginSom[1])}</b></div>
            <div className={d.roiPct[0] < 0 ? 'neg' : 'pos'}><small>{t('market.roi')}</small><b>{d.roiPct[0]}% … {d.roiPct[1]}%</b></div>
          </div>
          <p className="note">{t('market.costNote')}</p>
        </div>
      )}
      {d && !d.priceKnown && <p className="verdict-note">{t('market.noPrice')}</p>}
    </>
  );
}

// ---- 6. State support
function Support({ role, ha }) {
  const { t } = useI18n();
  const q = useFetch(() => api.support(role, num(ha)), [role, ha]);
  return (
    <>
      <Wait state={q} />
      <div className="mk-grid cols">
        {(q.data?.programs ?? []).map((p) => (
          <article key={p.id} className={p.fits ? 'mk-card prog' : 'mk-card prog dim'}>
            <span className={p.fits ? 'tag green' : 'tag'}>{p.fits ? t('market.fits') : t('market.maxHa', { n: p.maxHa })}</span>
            <b>{t(`market.programs.${p.id}.title`)}</b>
            <p className="hint">{t(`market.programs.${p.id}.desc`)}</p>
            <ul className="needs">{p.needs.map((n) => <li key={n}>{t(`market.needs.${n}`)}</li>)}</ul>
          </article>
        ))}
      </div>
      <p className="note">{t('market.supportNote')}</p>
    </>
  );
}

// ---- 7. Farmer school
function School() {
  const { t } = useI18n();
  const [done, setDone] = useState(load('lessons', []));
  const [open, setOpen] = useState(null);
  const toggle = (id) => { const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id]; setDone(next); save('lessons', next); };
  return (
    <>
      <p className="mk-band">{t('market.lessonsDone', { n: done.length, of: LESSONS.length })}</p>
      <div className="meter-track"><div className="meter-fill" style={{ width: `${(done.length / LESSONS.length) * 100}%` }} /></div>
      <div className="mk-grid cols">
        {LESSONS.map((id, i) => (
          <article key={id} className={done.includes(id) ? 'mk-card lesson done' : 'mk-card lesson'}>
            <span className="lesson-n">{done.includes(id) ? '✓' : i + 1}</span>
            <b>{t(`market.lessons.${id}.title`)}</b>
            <p className="hint">{open === id ? t(`market.lessons.${id}.body`) : t(`market.lessons.${id}.desc`)}</p>
            <div className="row">
              <button className="btn small" onClick={() => setOpen(open === id ? null : id)}>{t(open === id ? 'market.collapse' : 'market.read')}</button>
              <button className="btn small primary" onClick={() => toggle(id)}>{t(done.includes(id) ? 'market.undo' : 'market.markDone')}</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

// ---- 8. My requests
function Mine({ ctx }) {
  const { t } = useI18n();
  if (!ctx.requests.length) return <p className="hint">{t('market.noRequests')}</p>;
  return (
    <div className="mk-grid">
      {ctx.requests.map((r) => (
        <article key={r.id} className="mk-card">
          <span className="mk-ico"><Icon name={r.type === 'rent' ? 'rent' : r.type === 'sell' ? 'buy' : 'goods'} size={24} /></span>
          <div className="mk-main"><b>{r.title}</b><span className="hint">{t(`market.req.${r.type}`)} · {r.date}</span>{r.detail && <span className="hint">{r.detail}</span>}</div>
          <span className="tag green">{t('market.sent')}</span>
          <button className="btn small danger" onClick={() => ctx.removeRequest(r.id)}>{t('market.remove')}</button>
        </article>
      ))}
    </div>
  );
}

const SLIDES = [
  { id: 'rent', go: 'rent', tone: 'g1' },
  { id: 'buy', go: 'buy', tone: 'g2' },
  { id: 'support', go: 'support', tone: 'g3' },
];

// The market: a rotating banner, big category tiles and the section under them.
export default function MarketScreen({ user, plans, place, start }) {
  const { t } = useI18n();
  const last = plans[0];
  const [section, setSection] = useState(start?.section ?? 'rent');
  const [ha, setHa] = useState(start?.ha ? String(Math.round(start.ha * 10) / 10) : last ? String(Math.round(last.result.field.areaHa * 10) / 10) : '5');
  const [slide, setSlide] = useState(0);
  const [favs, setFavs] = useState(load('favs', []));
  const [requests, setRequests] = useState(load('requests', []));
  const basin = place?.basin ?? last?.result.field.basin;
  const crop0 = start?.crop ?? last?.input.plan;

  useEffect(() => { const id = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 5500); return () => clearInterval(id); }, []);
  useEffect(() => save('favs', favs), [favs]);
  useEffect(() => save('requests', requests), [requests]);

  const ctx = {
    favs,
    toggleFav: (id) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
    requests,
    addRequest: (r) => { setRequests((all) => [{ ...r, id: Date.now(), date: new Date().toISOString().slice(0, 10) }, ...all]); setSection('mine'); },
    removeRequest: (id) => setRequests((all) => all.filter((r) => r.id !== id)),
  };
  const body = {
    rent: <Rent key={start?.kind} basin={basin} ha={ha} setHa={setHa} kind0={start?.kind} ctx={ctx} />,
    buy: <Buy basin={basin} crop0={crop0} ctx={ctx} />,
    prices: <Prices />,
    goods: <Goods basin={basin} ctx={ctx} />,
    profit: <Profit crop0={crop0} ha={ha} setHa={setHa} />,
    support: <Support role={user.role} ha={ha} />,
    school: <School />,
    mine: <Mine ctx={ctx} />,
  }[section];

  return (
    <div className="screen market">
      <Guide role={user.role} tip={`market.${section}`} />
      <section className="mk-hero">
        {SLIDES.map((s, i) => (
          <div key={s.id} className={`mk-slide ${s.tone}${i === slide ? ' on' : ''}`} aria-hidden={i !== slide}>
            <div><h2>{t(`market.banner.${s.id}.t`)}</h2><p>{t(`market.banner.${s.id}.s`)}</p></div>
            <button className="btn gold" onClick={() => setSection(s.go)}>{t('market.open')}</button>
            <Icon name={s.id === 'support' ? 'support' : s.id === 'buy' ? 'buy' : 'rent'} size={120} />
          </div>
        ))}
        <div className="dots">{SLIDES.map((s, i) => <button key={s.id} className={i === slide ? 'on' : ''} onClick={() => setSlide(i)} aria-label={String(i + 1)} />)}</div>
      </section>
      <div className="mk-tiles">
        {SECTIONS.map((id) => (
          <button key={id} className={section === id ? 'mk-tile on' : 'mk-tile'} onClick={() => setSection(id)}>
            <Icon name={id} size={26} /><span>{t(`market.sections.${id}`)}</span>
            {id === 'mine' && requests.length > 0 && <i className="count">{requests.length}</i>}
          </button>
        ))}
      </div>
      <h2 className="mk-title">{t(`market.sections.${section}`)}</h2>
      <span className="badge badge-demo">{t('market.demo')}</span>
      <div key={section} className="mk-body">{body}</div>
    </div>
  );
}
