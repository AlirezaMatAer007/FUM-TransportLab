import Icon from '../Icon';
import type { NavItem, PageId } from '../../types';

interface SidebarProps {
  items: readonly NavItem[];
  activePage: PageId;
  labels: Record<PageId, string>;
  navLabel: string;
  subtitle: string;
  onNavigate: (page: PageId) => void;
}

export default function Sidebar({
  items,
  activePage,
  labels,
  navLabel,
  subtitle,
  onNavigate,
}: SidebarProps) {
  return (
    <div className="sidebar">
      <div className="sidebar__brand">
        <span className="brand-mark">
          <Icon name="brand" size={22} />
        </span>
        <div>
          <p className="sidebar__name" dir="ltr">
            FUM TransportLab
          </p>
          <p className="sidebar__subtitle">{subtitle}</p>
        </div>
      </div>

      <nav className="sidebar__nav" aria-label={navLabel}>
        <ul className="sidebar__list">
          {items.map(({ id }) => (
            <li key={id}>
              <button
                type="button"
                className="nav-item"
                aria-current={id === activePage ? 'page' : undefined}
                onClick={() => onNavigate(id)}
              >
                <Icon name={id} />
                <span className="nav-item__label">{labels[id]}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}