import styles from './Header.module.css';

export function Header({ title, subtitle, actions }) {
  return (
    <header className={styles.header}>
      <div className={styles.headerLeft}>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      {actions && <div className={styles.headerRight}>{actions}</div>}
    </header>
  );
}
