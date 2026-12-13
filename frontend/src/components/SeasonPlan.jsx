import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useI18n } from '../i18n';
import { fmtDay, fmtInt } from '../lib/format';
import Icon from './Icon';

// The season as a road with five stops: soil, sowing, care, harvest, sale. Dates and rent come from POST /season.
export default function SeasonPlan({ plan, goMarket }) {
  const { t, lang } = useI18n();
  const [data, setData] = useState(null);
  const sowing = plan.result.options[0]?.sowing;
  const { plan: crop } = plan.input;
  const areaHa = plan.result.field.areaHa;

  useEffect(() => {
    let on = true;
    api.season({ crop, areaHa, sowing }).then((d) => on && setData(d)).catch(() => on && setData(false));
    return () => (on = false);
  }, [crop, areaHa, sowing?.earliest, sowing?.latest]); // eslint-disable-line react-hooks/exhaustive-deps

  if (data === false) return <section className="card"><h3>{t('season2.title')}</h3><p className="hint">{t('season2.none')}</p></section>;
  if (!data) return null;
  const day = (md) => fmtDay(md, lang);
  return (
    <section className="card season-road reveal">
      <div className="road-head">
        <div><span className="eyebrow">{t('season2.eyebrow')}</span><h3>{t('season2.title')}</h3></div>
        <div className="road-total"><small>{t('season2.total')}</small><b>≈ {fmtInt(data.rentTotalSom, lang)} {t('market.som')}</b></div>
      </div>
      <ol className="road">
        {data.stages.map((s, i) => (
          <li key={s.id} className="stop" style={{ '--i': i }}>
            <span className="stop-dot"><Icon name={s.id} size={20} /></span>
            <div className="stop-body">
              <b>{t(`season2.stage.${s.id}`)}</b>
              <span className="stop-date">{day(s.from)} – {day(s.to)}{s.nextYear ? ` · ${t('season2.nextYear')}` : ''}</span>
              <p className="hint">{t(`season2.hint.${s.id}`)}</p>
              <div className="stop-tags">
                <span className="tag"><Icon name={s.machine} size={14} /> {t(`market.kinds.${s.machine}`)}</span>
                {s.rentSom != null && <span className="tag gold">≈ {fmtInt(s.rentSom, lang)} {t('market.som')}</span>}
                <button className="tag go" onClick={() => goMarket(s.id === 'sale' ? 'buy' : 'rent', { crop, ha: areaHa, kind: s.machine })}>
                  {t(s.id === 'sale' ? 'season2.findBuyer' : 'season2.findMachine')} →
                </button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {data.assumedSowing && <p className="hint">{t('season2.assumed')}</p>}
      <p className="note">{t('market.demo')}</p>
    </section>
  );
}
