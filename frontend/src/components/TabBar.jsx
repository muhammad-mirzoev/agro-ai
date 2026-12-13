import { useI18n } from '../i18n';
import Icon from './Icon';

// A strip of sections under the header on wide screens, a floating bar at the bottom on phones.
export default function TabBar({ tabs, tab, setTab }) {
  const { t } = useI18n();
  return (
    <nav className="tabbar" aria-label={t('app.name')}>
      {tabs.map((id) => (
        <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)} data-tour={id} title={t(`tabs.${id}`)}>
          <Icon name={id} />
          <span>{t(`tabs.${id}`)}</span>
          {id === 'market' && <i className="new-tag">{t('tabs.new')}</i>}
        </button>
      ))}
    </nav>
  );
}
