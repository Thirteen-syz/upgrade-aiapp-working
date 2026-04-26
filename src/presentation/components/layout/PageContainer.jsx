import styles from './PageContainer.module.css';

export function PageContainer({ children, noPadding = false }) {
  return (
    <main className={[styles.container, noPadding ? styles.noPadding : ''].filter(Boolean).join(' ')}>
      {children}
    </main>
  );
}
