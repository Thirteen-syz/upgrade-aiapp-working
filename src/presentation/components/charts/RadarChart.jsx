import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend } from 'recharts';
import { colors } from '../../../core/constants/theme';

export const RadarChartComponent = ({ 
  data, 
  title,
  height = 300,
  color = colors.primary,
  dataKey = 'value',
  categories = []
}) => {
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ 
          backgroundColor: colors.white, 
          border: `1px solid ${colors.border}`,
          borderRadius: '8px',
          padding: '12px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
        }}>
          <p style={{ margin: 0, fontWeight: 600, color: colors.text }}>
            {payload[0].payload.name}
          </p>
          <p style={{ margin: '4px 0 0', color: payload[0].color }}>
            {dataKey}: {payload[0].value}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ width: '100%' }}>
      {title && (
        <h3 style={{ 
          fontSize: '16px', 
          fontWeight: 600, 
          color: colors.text,
          marginBottom: '16px'
        }}>
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke={colors.border} />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: colors.textLight, fontSize: 12 }}
          />
          <PolarRadiusAxis 
            angle={90} 
            domain={[0, 100]} 
            tick={{ fill: colors.textLight, fontSize: 10 }}
          />
          <Radar 
            name={categories[0] || '数据'} 
            dataKey={dataKey} 
            stroke={color}
            fill={color}
            fillOpacity={0.3}
            strokeWidth={2}
          />
          <Legend />
          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RadarChartComponent;