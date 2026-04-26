import styles from './ProgressChart.module.css';

export function ProgressChart({ percent, color, size = 'md', showLabel = true }) {
  const getColor = () => {
    if (percent >= 100) return 'var(--color-danger)';
    if (percent >= 80) return 'var(--color-warning)';
    return color || 'var(--color-primary)';
  };

  const getLabel = () => {
    if (percent >= 100) return '已超支';
    if (percent >= 80) return '即将超支';
    return '';
  };

  return (
    <div className={[styles.progressWrapper, styles[size]].join(' ')}>
      <div className={styles.progressContainer}>
        <svg viewBox="0 0 100 100" className={styles.progressSvg}>
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="var(--color-border)"
            strokeWidth="10"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={getColor()}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${Math.min(percent, 100) * 2.83} 283`}
            transform="rotate(-90 50 50)"
            className={styles.progressCircle}
          />
        </svg>
        {showLabel && (
          <div className={styles.progressLabel}>
            <span className={styles.percent}>{Math.min(percent, 100).toFixed(0)}%</span>
            {getLabel() && <span className={styles.warningLabel}>{getLabel()}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

export function BudgetProgressCard({ category, icon, budget, spent, color }) {
  const percent = budget > 0 ? (spent / budget) * 100 : 0;
  const remaining = budget - spent;

  return (
    <div className={styles.budgetCard}>
      <div className={styles.budgetHeader}>
        <div className={styles.budgetCategory}>
          <span className={styles.budgetIcon}>{icon}</span>
          <span className={styles.budgetName}>{category}</span>
        </div>
        <ProgressChart percent={percent} color={color} size="sm" />
      </div>
      <div className={styles.budgetInfo}>
        <div className={styles.budgetAmount}>
          <span className={styles.spent}>¥{spent.toLocaleString()}</span>
          <span className={styles.separator}>/</span>
          <span className={styles.total}>¥{budget.toLocaleString()}</span>
        </div>
        <span className={[styles.remaining, remaining < 0 ? styles.overBudget : ''].join(' ')}>
          {remaining >= 0 ? `剩余 ¥${remaining.toLocaleString()}` : `超支 ¥${Math.abs(remaining).toLocaleString()}`}
        </span>
      </div>
    </div>
  );
}
