import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const defaultOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      position: 'right',
      labels: {
        usePointStyle: true,
        padding: 15,
        font: {
          size: 12
        }
      }
    },
    tooltip: {
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      padding: 12,
      titleFont: {
        size: 13
      },
      bodyFont: {
        size: 12
      },
      callbacks: {
        label: function(context) {
          const value = context.parsed;
          const total = context.dataset.data.reduce((a, b) => a + b, 0);
          const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
          return `¥${value.toLocaleString()} (${percentage}%)`;
        }
      }
    }
  },
  cutout: '60%'
};

export function PieChart({ data, options = {}, height = 300 }) {
  const colors = [
    '#4F46E5', '#10B981', '#F59E0B', '#EF4444',
    '#8B5CF6', '#EC4899', '#06B6D4', '#6366F1',
    '#14B8A6', '#F43F5E', '#22C55E', '#64748B'
  ];

  const chartData = {
    labels: data.labels || [],
    datasets: [{
      data: data.values || data.data || [],
      backgroundColor: data.colors || colors.slice(0, (data.labels || []).length),
      borderWidth: 0,
      hoverOffset: 4
    }]
  };

  const chartOptions = {
    ...defaultOptions,
    ...options,
    plugins: {
      ...defaultOptions.plugins,
      ...(options.plugins || {})
    }
  };

  return (
    <div style={{ height, position: 'relative' }}>
      <Pie data={chartData} options={chartOptions} />
    </div>
  );
}

export function CategoryPieChart({ categoryData, height = 300 }) {
  const labels = Object.keys(categoryData);
  const values = Object.values(categoryData);

  return (
    <PieChart
      data={{ labels, values }}
      height={height}
    />
  );
}
