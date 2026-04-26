import { forwardRef } from 'react';
import styles from './Select.module.css';

export const Select = forwardRef(({
  label,
  error,
  helper,
  options = [],
  placeholder = '请选择',
  fullWidth = true,
  className = '',
  ...props
}, ref) => {
  const selectWrapper = [
    styles.selectWrapper,
    fullWidth ? styles.fullWidth : '',
    error ? styles.hasError : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={selectWrapper}>
      {label && <label className={styles.label}>{label}</label>}
      <select
        ref={ref}
        className={[styles.select, className].filter(Boolean).join(' ')}
        {...props}
      >
        <option value="" disabled>{placeholder}</option>
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className={styles.error}>{error}</span>}
      {helper && !error && <span className={styles.helper}>{helper}</span>}
    </div>
  );
});

Select.displayName = 'Select';
