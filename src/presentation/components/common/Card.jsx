import styles from './Card.module.css';

export function Card({
  children,
  title,
  subtitle,
  extra,
  padding = 'md',
  hoverable = false,
  onClick,
  className = ''
}) {
  const cardClass = [
    styles.card,
    styles[`padding-${padding}`],
    hoverable ? styles.hoverable : '',
    onClick ? styles.clickable : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={cardClass} onClick={onClick}>
      {(title || extra) && (
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            {title && <h3 className={styles.title}>{title}</h3>}
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          {extra && <div className={styles.extra}>{extra}</div>}
        </div>
      )}
      <div className={styles.content}>
        {children}
      </div>
    </div>
  );
}

export function StatCard({ icon, label, value, trend, trendValue, color }) {
  return (
    <Card>
      <div className={styles.statCard}>
        <div className={styles.statIcon} style={{ backgroundColor: color + '20' }}>
          <span style={{ fontSize: '1.5rem' }}>{icon}</span>
        </div>
        <div className={styles.statInfo}>
          <span className={styles.statLabel}>{label}</span>
          <span className={styles.statValue}>{value}</span>
          {trend && (
            <span className={[styles.statTrend, styles[trend]].join(' ')}>
              {trend === 'up' ? '↑' : '↓'} {trendValue}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
