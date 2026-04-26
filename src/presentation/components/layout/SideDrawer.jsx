import { useEffect } from 'react';
import { colors, shadows } from '../../../core/constants/theme';
import styles from './SideDrawer.module.css';

export const SideDrawer = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  position = 'left',
  width = '280px'
}) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  const drawerStyle = {
    position: 'fixed',
    top: 0,
    [position]: 0,
    width,
    height: '100vh',
    backgroundColor: colors.white,
    boxShadow: shadows.lg,
    zIndex: 1001,
    display: 'flex',
    flexDirection: 'column',
    animation: position === 'left' ? 'slideInLeft' : 'slideInRight',
  };

  const overlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
    animation: 'fadeIn',
  };

  return (
    <>
      <div className={styles.overlay} style={overlayStyle} onClick={handleOverlayClick} />
      <div className={styles.drawer} style={drawerStyle}>
        {title && (
          <div className={styles.header}>
            <h2 className={styles.title}>{title}</h2>
            <button className={styles.closeButton} onClick={onClose}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
        )}
        <div className={styles.content}>
          {children}
        </div>
      </div>
    </>
  );
};

export default SideDrawer;