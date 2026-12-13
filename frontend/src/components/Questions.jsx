import { useState } from 'react';
import { useI18n } from '../i18n';
import { CROP_IDS } from '../data/ids';
import { CanalDiagram, CropIcon, SoilIcon, SourceIcon } from './Art';
import Icon from './Icon';
import Plant from './Plant';

const drops = (n) => (
  <span className="drops" aria-hidden="true">{'💧'.repeat(n)}</span>
);
const NORMAL_YEAR_ICON = { enough: drops(3), sometimes: drops(2), often: drops(1), unknown: <b className="q-mark">?</b> };

// The questions in order, in the shape of POST /farmer. The canal question appears only for canal or pump water.
// Each answer has a small picture, so the choice is quick to read on a phone.
export function buildSteps(answers, t) {
  const crop = (id) => t(`crops.${id}`);
  const cropIcon = (id) => <CropIcon id={id} size={36} />;
  const onCanal = answers.source === 'gravity' || answers.source === 'pump';
  return [
    { key: 'previous', title: t('q.previous'), hint: t('q.previousHint'), options: [...CROP_IDS, 'none'], label: crop, icon: cropIcon, tiles: true },
    { key: 'previous2', title: t('q.previous2'), hint: t('q.previous2Hint'), options: [...CROP_IDS, 'none'], label: crop, icon: cropIcon, tiles: true },
    { key: 'plan', title: t('q.plan'), hint: t('q.planHint'), options: CROP_IDS, label: crop, icon: cropIcon, tiles: true },
    { key: 'winterWheat', title: t('q.winterWheat'), hint: t('q.winterWheatHint'), options: ['yes', 'no'], label: (id) => t(`q.${id}`), icon: (id) => <CropIcon id={id === 'yes' ? 'wheat' : 'none'} size={36} /> },
    { key: 'source', title: t('q.source'), options: ['gravity', 'pump', 'well'], label: (id) => t(`q.${id}`), icon: (id) => <SourceIcon id={id} size={40} />, tiles: true },
    ...(onCanal ? [{ key: 'position', title: t('q.position'), options: ['start', 'middle', 'end'], label: (id) => t(`position.${id}`), canal: true }] : []),
    { key: 'normalYear', title: t('q.normalYear'), options: ['enough', 'sometimes', 'often', 'unknown'], label: (id) => t(`q.${id}`), icon: (id) => NORMAL_YEAR_ICON[id] },
    { key: 'soil', title: t('q.soil'), hint: t('q.soilHint'), options: ['sandy', 'medium', 'clay', 'unknown'], label: (id) => t(`soil.${id}`), icon: (id) => <SoilIcon id={id} size={36} />, tiles: true },
  ];
}

// The questions come in four stages, like the life of a field: its past, what to sow, water, soil. A last stop
// shows every answer before the numbers are counted. The little plant grows with each answer.
const STAGES = [
  { id: 'history', keys: ['previous', 'previous2'], icon: 'soil' },
  { id: 'crop', keys: ['plan', 'winterWheat'], icon: 'sowing' },
  { id: 'water', keys: ['source', 'position', 'normalYear'], icon: 'care' },
  { id: 'soil', keys: ['soil'], icon: 'field' },
];

export default function Questions({ answers, setAnswers, onSubmit, hasField, busy }) {
  const { t } = useI18n();
  const steps = buildSteps(answers, t);
  const byKey = Object.fromEntries(steps.map((step) => [step.key, step]));
  const stages = STAGES.map((st) => ({ ...st, steps: st.keys.map((k) => byKey[k]).filter(Boolean) }));
  const complete = (st) => st.steps.every((step) => answers[step.key]);
  const firstOpen = stages.findIndex((st) => !complete(st));
  const reach = firstOpen === -1 ? stages.length : firstOpen; // the furthest stage that may be opened
  const [cur, setCur] = useState(reach);
  const at = Math.min(cur, reach);
  const stage = stages[at];
  const done = steps.filter((step) => answers[step.key]).length;
  const choose = (key, value) => setAnswers({ ...answers, [key]: value });

  return (
    <div className="wizard">
      <div className="wiz-top">
        <ol className="stager" aria-label={t('q.progress', { n: done, of: steps.length })}>
          {[...stages, { id: 'review', icon: 'plan' }].map((st, i) => (
            <li key={st.id} className={i === at ? 'now' : i < reach ? 'ok' : ''}>
              <button onClick={() => i <= reach && setCur(i)} disabled={i > reach} aria-current={i === at ? 'step' : undefined}>
                <span className="stager-dot">{i < reach && i !== at ? '✓' : <Icon name={st.icon} size={18} />}</span>
                <span className="stager-label">{t(`q.stage.${st.id}`)}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="wiz-plant"><Plant level={Math.min(3, Math.floor((done / steps.length) * 4))} size={64} /><small>{done}/{steps.length}</small></div>
      </div>

      {stage ? (
        <section className="wiz-card" key={stage.id}>
          <span className="eyebrow">{t('q.stageOf', { n: at + 1, of: stages.length + 1 })}</span>
          <h3>{t(`q.stage.${stage.id}`)}</h3>
          <p className="hint">{t(`q.stageHint.${stage.id}`)}</p>
          {stage.steps.map((step) => (
            <fieldset key={step.key} className={answers[step.key] ? 'q-block done' : 'q-block'}>
              <legend>{step.title}</legend>
              {step.hint && <p className="hint">{step.hint}</p>}
              {step.canal && <div className="q-canal"><CanalDiagram you={answers.position || null} width={280} labels={{ title: step.title }} /></div>}
              <div className={step.tiles ? 'chips tiles' : 'chips'}>
                {step.options.map((id) => (
                  <button key={id} className={answers[step.key] === id ? 'chip on' : 'chip'} onClick={() => choose(step.key, id)} aria-pressed={answers[step.key] === id}>
                    {step.icon && <span className="chip-icon">{step.icon(id)}</span>}
                    <span>{step.label(id)}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
          <div className="wiz-nav">
            <button className="btn" onClick={() => setCur(at - 1)} disabled={at === 0}>← {t('q.back')}</button>
            <button className="btn primary" onClick={() => setCur(at + 1)} disabled={!complete(stage)}>{t('q.next')}</button>
          </div>
        </section>
      ) : (
        <section className="wiz-card review" key="review">
          <span className="eyebrow">{t('q.stageOf', { n: stages.length + 1, of: stages.length + 1 })}</span>
          <h3>{t('q.reviewTitle')}</h3>
          <p className="hint">{t('q.reviewHint')}</p>
          <ul className="review-list">
            {steps.map((step) => (
              <li key={step.key}>
                <span className="hint">{step.title}</span>
                <b>{step.icon && <span className="chip-icon small">{step.icon(answers[step.key])}</span>}{step.label(answers[step.key])}</b>
                <button className="link" onClick={() => setCur(stages.findIndex((st) => st.keys.includes(step.key)))}>{t('q.edit')}</button>
              </li>
            ))}
          </ul>
          {!hasField && <p className="hint strong">{t('q.needField')}</p>}
          <div className="wiz-nav">
            <button className="btn" onClick={() => setCur(at - 1)}>← {t('q.back')}</button>
            <button className="btn primary big-cta" onClick={onSubmit} disabled={!hasField || busy}>{busy ? t('common.loading') : t('q.submit')}</button>
          </div>
        </section>
      )}
    </div>
  );
}
