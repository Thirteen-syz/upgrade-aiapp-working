export const theme = {
  colors: {
    primary: '#4F46E5',
    primaryHover: '#4338CA',
    primaryLight: '#EEF2FF',
    secondary: '#10B981',
    secondaryHover: '#059669',
    danger: '#EF4444',
    dangerHover: '#DC2626',
    dangerLight: '#FEF2F2',
    warning: '#F59E0B',
    warningHover: '#D97706',
    warningLight: '#FFFBEB',
    success: '#10B981',
    successLight: '#ECFDF5',
    background: '#F9FAFB',
    surface: '#FFFFFF',
    surfaceHover: '#F3F4F6',
    border: '#E5E7EB',
    borderLight: '#F3F4F6',
    textPrimary: '#111827',
    textSecondary: '#6B7280',
    textTertiary: '#9CA3AF',
    textInverse: '#FFFFFF',
    shadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    shadowMd: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    shadowLg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    xxl: '3rem',
  },
  borderRadius: {
    sm: '0.25rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
    full: '9999px',
  },
  fontSize: {
    xs: '0.75rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    xxl: '1.5rem',
    xxxl: '2rem',
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  breakpoints: {
    mobile: '640px',
    tablet: '768px',
    desktop: '1024px',
    wide: '1280px',
  },
  transitions: {
    fast: '150ms ease',
    normal: '250ms ease',
    slow: '350ms ease',
  },
};

export const cssVariables = `
  :root {
    --color-primary: ${theme.colors.primary};
    --color-primary-hover: ${theme.colors.primaryHover};
    --color-primary-light: ${theme.colors.primaryLight};
    --color-secondary: ${theme.colors.secondary};
    --color-danger: ${theme.colors.danger};
    --color-danger-hover: ${theme.colors.dangerHover};
    --color-danger-light: ${theme.colors.dangerLight};
    --color-warning: ${theme.colors.warning};
    --color-warning-hover: ${theme.colors.warningHover};
    --color-warning-light: ${theme.colors.warningLight};
    --color-background: ${theme.colors.background};
    --color-surface: ${theme.colors.surface};
    --color-border: ${theme.colors.border};
    --color-text-primary: ${theme.colors.textPrimary};
    --color-text-secondary: ${theme.colors.textSecondary};
    --color-shadow: ${theme.colors.shadow};
  }
`;
