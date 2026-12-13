import { useState } from 'react';
import { useI18n } from '../i18n';
import { load, save } from '../lib/storage';
import Character from './Characters';

const WHO = { farmer: 'ata', manager: 'cholpon' };
const FACTS = 4; // short pieces of advice: click the guide to hear the next one

// Ata (farmer) or Cholpon (canal manager) with a tip for the screen. Click the character: a new piece of advice.
// Tips can be hidden; the face stays as a small button to bring them back.
export default function Guide({ role, tip, vars }) {
  const { t } = useI18n();
  const [hidden, setHidden] = useState(load('guideHidden', false));
  const [fact, setFact] = useState(-1); // -1: the tip of this screen
  const [hop, setHop] = useState(0);

  function toggle(next) {
    setHidden(next);
    save('guideHidden', next);
  }
  const talk = () => { setFact(fact + 1 >= FACTS ? -1 : fact + 1); setHop(hop + 1); };

  if (hidden) {
    return (
      <button className="guide-mini" onClick={() => toggle(false)} title={t('guide.show')} aria-label={t('guide.show')}>
        <Character who={WHO[role]} size={44} />
      </button>
    );
  }
  return (
    <aside className={`guide guide-${role}`} aria-live="polite">
      <button className="guide-face" key={hop} onClick={talk} title={t('guide.ask')} aria-label={t('guide.ask')}>
        <Character who={WHO[role]} size={92} />
      </button>
      <div className="guide-bubble">
        <b className="guide-name">{t(`guide.name.${role}`)}</b>
        <p key={`${tip}-${fact}`}>{fact < 0 ? t(`guide.${tip}`, vars) : t(`guide.fact.${fact}`)}</p>
        <button className="guide-more" onClick={talk}>{t('guide.more')}</button>
      </div>
      <button className="guide-close" onClick={() => toggle(true)} title={t('guide.hide')} aria-label={t('guide.hide')}>×</button>
    </aside>
  );
}
