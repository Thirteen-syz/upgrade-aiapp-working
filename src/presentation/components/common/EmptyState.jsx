import styles from './EmptyState.module.css';

export function EmptyState({
  icon = '📭',
  title = '暂无数据',
  description = '',
  action,
  actionLabel,
  className = ''
}) {
  return (
    <div className={[styles.emptyState, className].filter(Boolean).join(' ')}>
      <span className={styles.icon}>{icon}</span>
      <h3 className={styles.title}>{title}</h3>
      {description && <p className={styles.description}>{description}</p>}
      {action && actionLabel && (
        <button className={styles.action} onClick={action}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
