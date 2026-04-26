import { forwardRef } from 'react';
import styles from './Input.module.css';

export const Input = forwardRef(({
  label,
  error,
  helper,
  icon,
  type = 'text',
  fullWidth = true,
  className = '',
  ...props
}, ref) => {
  const inputWrapper = [
    styles.inputWrapper,
    fullWidth ? styles.fullWidth : '',
    error ? styles.hasError : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={inputWrapper}>
      {label && <label className={styles.label}>{label}</label>}
      <div className={styles.inputContainer}>
        {icon && <span className={styles.icon}>{icon}</span>}
        <input
          ref={ref}
          type={type}
          className={[styles.input, icon ? styles.hasIcon : '', className].filter(Boolean).join(' ')}
          {...props}
        />
      </div>
      {error && <span className={styles.error}>{error}</span>}
      {helper && !error && <span className={styles.helper}>{helper}</span>}
    </div>
  );
});

Input.displayName = 'Input';
