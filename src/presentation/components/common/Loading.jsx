import styles from './Loading.module.css';

export function Loading({ size = 'md', text = '加载中...', fullScreen = false }) {
  const spinnerClass = [styles.spinner, styles[size]].filter(Boolean).join(' ');

  if (fullScreen) {
    return (
      <div className={styles.fullScreen}>
        <div className={spinnerClass}></div>
        {text && <span className={styles.text}>{text}</span>}
      </div>
    );
  }

  return (
    <div className={styles.loading}>
      <div className={spinnerClass}></div>
      {text && <span className={styles.text}>{text}</span>}
    </div>
  );
}

export function PageLoading() {
  return <Loading fullScreen text="页面加载中..." />;
}
