import Icon from '../Icon';
import type { IconName, Messages, PageId } from '../../types';

interface DashboardPlaceholderProps {
  t: Messages;
  onNavigate: (page: PageId) => void;
}

interface TopicCardProps {
  icon: IconName;
  tone: 'heat' | 'mass';
  title: string;
  description: string;
  formula: string;
  unit: string;
  actionLabel: string;
  onOpen: () => void;
}

function TopicCard({
  icon,
  tone,
  title,
  description,
  formula,
  unit,
  actionLabel,
  onOpen,
}: TopicCardProps) {
  return (
    <article className={`card card--${tone}`}>
      <span className="card__icon" aria-hidden="true">
        <Icon name={icon} size={24} />
      </span>
      <h3 className="card__title">{title}</h3>
      <p className="card__description">{description}</p>
      <p className="card__meta">
        <span className="sci-chip" dir="ltr">
          {formula}
        </span>
        <span className="sci-chip" dir="ltr">
          {unit}
        </span>
      </p>
      <button type="button" className="card__action" onClick={onOpen}>
        {actionLabel}
        <Icon name="arrow" size={18} className="icon--directional" />
      </button>
    </article>
  );
}

export default function DashboardPlaceholder({ t, onNavigate }: DashboardPlaceholderProps) {
  return (
    <div className="dashboard">
      <section className="welcome" aria-labelledby="welcome-title">
        <p className="eyebrow">{t.welcomeEyebrow}</p>
        <h2 id="welcome-title" className="welcome__title">
          {t.welcomeTitle}
        </h2>
        <p className="welcome__text">{t.welcomeText}</p>
        <p className="status-pill">
          <span className="status-pill__dot" aria-hidden="true" />
          <span>{t.statusLabel}:</span>
          <span className="status-pill__value">{t.statusText}</span>
        </p>
      </section>

      <div className="dashboard__cards">
        <TopicCard
          icon="heat"
          tone="heat"
          title={t.heatTitle}
          description={t.heatDescription}
          formula="q″ = −k ∇T"
          unit="W·m⁻¹·K⁻¹"
          actionLabel={t.openAction}
          onOpen={() => onNavigate('learning')}
        />
        <TopicCard
          icon="mass"
          tone="mass"
          title={t.massTitle}
          description={t.massDescription}
          formula="J = −D ∇C"
          unit="m²·s⁻¹"
          actionLabel={t.openAction}
          onOpen={() => onNavigate('learning')}
        />

        <article className="card card--lab">
          <span className="card__icon" aria-hidden="true">
            <Icon name="laboratory" size={24} />
          </span>
          <div className="card__body">
            <h3 className="card__title">{t.labTitle}</h3>
            <p className="card__description">{t.labDescription}</p>
          </div>
          <button type="button" className="card__action" onClick={() => onNavigate('laboratory')}>
            {t.openLaboratory}
            <Icon name="arrow" size={18} className="icon--directional" />
          </button>
        </article>
      </div>
    </div>
  );
}