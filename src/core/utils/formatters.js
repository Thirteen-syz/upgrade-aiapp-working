export const formatCurrency = (amount, showSign = false) => {
  const num = parseFloat(amount) || 0;
  const formatted = new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);

  if (showSign && num > 0) {
    return '+' + formatted;
  }
  return formatted;
};

export const formatNumber = (num, decimals = 2) => {
  const n = parseFloat(num) || 0;
  return n.toFixed(decimals);
};

export const formatDate = (timestamp, format = 'full') => {
  if (!timestamp) return '-';

  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return '-';

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  switch (format) {
    case 'date':
      return `${year}-${month}-${day}`;
    case 'month':
      return `${year}-${month}`;
    case 'time':
      return `${hours}:${minutes}`;
    case 'short':
      return `${month}/${day}`;
    case 'full':
    default:
      return `${year}-${month}-${day} ${hours}:${minutes}`;
  }
};

export const formatRelativeTime = (timestamp) => {
  if (!timestamp) return '-';

  const now = Date.now();
  const diff = now - new Date(timestamp).getTime();

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}天前`;
  if (hours > 0) return `${hours}小时前`;
  if (minutes > 0) return `${minutes}分钟前`;
  return '刚刚';
};

export const formatPercentage = (value, total) => {
  if (!total || total === 0) return '0%';
  return ((value / total) * 100).toFixed(1) + '%';
};

export const parseAmount = (str) => {
  if (typeof str === 'number') return str;
  if (!str) return 0;

  const cleaned = str.replace(/[¥￥,$，]/g, '').trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
};

export const truncateText = (text, maxLength = 20) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const getMonthRange = (year, month) => {
  const start = new Date(year, month - 1, 1).getTime();
  const end = new Date(year, month, 0, 23, 59, 59, 999).getTime();
  return { start, end };
};

export const getDateRange = (period) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  switch (period) {
    case 'day':
      return {
        start: today.getTime(),
        end: today.getTime() + 24 * 60 * 60 * 1000 - 1
      };
    case 'week':
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      return {
        start: weekStart.getTime(),
        end: weekStart.getTime() + 7 * 24 * 60 * 60 * 1000 - 1
      };
    case 'month':
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      return {
        start: monthStart.getTime(),
        end: monthEnd.getTime()
      };
    case 'year':
      const yearStart = new Date(now.getFullYear(), 0, 1);
      const yearEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
      return {
        start: yearStart.getTime(),
        end: yearEnd.getTime()
      };
    default:
      return { start: 0, end: Date.now() };
  }
};
