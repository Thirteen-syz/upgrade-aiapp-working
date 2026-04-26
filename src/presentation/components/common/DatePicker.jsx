import { forwardRef } from 'react';
import styles from './DatePicker.module.css';

export const DatePicker = forwardRef(({
  label,
  error,
  helper,
  fullWidth = true,
  className = '',
  ...props
}, ref) => {
  const pickerWrapper = [
    styles.pickerWrapper,
    fullWidth ? styles.fullWidth : '',
    error ? styles.hasError : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={pickerWrapper}>
      {label && <label className={styles.label}>{label}</label>}
      <input
        type="date"
        ref={ref}
        className={[styles.datePicker, className].filter(Boolean).join(' ')}
        {...props}
      />
      {error && <span className={styles.error}>{error}</span>}
      {helper && !error && <span className={styles.helper}>{helper}</span>}
    </div>
  );
});

DatePicker.displayName = 'DatePicker';
