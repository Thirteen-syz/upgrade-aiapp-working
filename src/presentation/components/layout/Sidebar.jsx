import { NavLink } from 'react-router-dom';
import styles from './Sidebar.module.css';

const navItems = [
  { path: '/', icon: '🏠', label: '首页' },
  { path: '/accounts', icon: '💼', label: '账户' },
  { path: '/transactions', icon: '💳', label: '记账' },
  { path: '/statistics', icon: '📊', label: '统计' },
  { path: '/budget', icon: '🎯', label: '预算' },
  { path: '/settings', icon: '⚙️', label: '设置' }
];

export function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <span className={styles.logoIcon}>💰</span>
        <span className={styles.logoText}>资产管家</span>
      </div>
      <nav className={styles.nav}>
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              [styles.navItem, isActive ? styles.active : ''].filter(Boolean).join(' ')
            }
          >
            <span className={styles.navIcon}>{item.icon}</span>
            <span className={styles.navLabel}>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
