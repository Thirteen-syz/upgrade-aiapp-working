import { colors, borderRadius } from '../../../core/constants/theme';

export const ScoreBadge = ({ 
  score, 
  maxScore = 100, 
  size = 'md',
  showLabel = true,
  label
}) => {
  const percentage = Math.min(100, Math.max(0, (score / maxScore) * 100));
  
  const getColor = () => {
    if (percentage >= 80) return colors.secondary;
    if (percentage >= 60) return colors.primary;
    if (percentage >= 40) return colors.accent;
    return colors.danger;
  };

  const getLabelText = () => {
    if (label) return label;
    if (percentage >= 80) return '优秀';
    if (percentage >= 60) return '良好';
    if (percentage >= 40) return '中等';
    return '较差';
  };

  const sizeStyles = {
    sm: { fontSize: '12px', padding: '2px 8px', minWidth: '48px' },
    md: { fontSize: '14px', padding: '4px 12px', minWidth: '60px' },
    lg: { fontSize: '16px', padding: '6px 16px', minWidth: '72px' },
  };

  const containerStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
  };

  const badgeStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 600,
    borderRadius: borderRadius.full,
    color: colors.white,
    backgroundColor: getColor(),
    ...sizeStyles[size],
  };

  const labelStyle = {
    fontSize: size === 'sm' ? '11px' : size === 'lg' ? '14px' : '12px',
    color: colors.textLight,
  };

  return (
    <div style={containerStyle}>
      <span style={badgeStyle}>
        {score}
      </span>
      {showLabel && (
        <span style={labelStyle}>{getLabelText()}</span>
      )}
    </div>
  );
};

export const ProgressBadge = ({
  current,
  total,
  size = 'md',
  label
}) => {
  const percentage = total > 0 ? (current / total) * 100 : 0;

  const sizeStyles = {
    sm: { height: '6px', fontSize: '11px' },
    md: { height: '8px', fontSize: '12px' },
    lg: { height: '10px', fontSize: '14px' },
  };

  const getColor = () => {
    if (percentage >= 80) return colors.secondary;
    if (percentage >= 50) return colors.primary;
    return colors.accent;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {label && (
          <span style={{ fontSize: sizeStyles[size].fontSize, color: colors.textLight }}>
            {label}
          </span>
        )}
        <span style={{ fontSize: sizeStyles[size].fontSize, color: colors.text, fontWeight: 500 }}>
          {current} / {total}
        </span>
      </div>
      <div style={{ 
        width: '100%', 
        height: sizeStyles[size].height, 
        backgroundColor: colors.border, 
        borderRadius: borderRadius.full,
        overflow: 'hidden'
      }}>
        <div style={{ 
          width: `${percentage}%`, 
          height: '100%', 
          backgroundColor: getColor(),
          borderRadius: borderRadius.full,
          transition: 'width 0.3s ease'
        }} />
      </div>
    </div>
  );
};

export default ScoreBadge;