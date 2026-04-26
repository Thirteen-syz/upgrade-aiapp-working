export const INCOME_CATEGORIES = [
  { id: 'salary', name: '工资', icon: '💰', color: '#10B981' },
  { id: 'bonus', name: '奖金', icon: '🎁', color: '#3B82F6' },
  { id: 'investment', name: '投资收益', icon: '📈', color: '#8B5CF6' },
  { id: 'gift', name: '礼金', icon: '🎀', color: '#EC4899' },
  { id: 'refund', name: '退款', icon: '↩️', color: '#06B6D4' },
  { id: 'other_income', name: '其他收入', icon: '💵', color: '#6B7280' }
];

export const EXPENSE_CATEGORIES = [
  { id: 'food', name: '餐饮', icon: '🍜', color: '#EF4444' },
  { id: 'transport', name: '交通', icon: '🚗', color: '#F59E0B' },
  { id: 'housing', name: '住房', icon: '🏠', color: '#8B5CF6' },
  { id: 'shopping', name: '购物', icon: '🛒', color: '#EC4899' },
  { id: 'entertainment', name: '娱乐', icon: '🎮', color: '#10B981' },
  { id: 'medical', name: '医疗', icon: '🏥', color: '#3B82F6' },
  { id: 'education', name: '教育', icon: '📚', color: '#06B6D4' },
  { id: 'communication', name: '通讯', icon: '📱', color: '#6366F1' },
  { id: 'beauty', name: '美容', icon: '💄', color: '#F43F5E' },
  { id: 'sports', name: '运动', icon: '⚽', color: '#22C55E' },
  { id: 'travel', name: '旅行', icon: '✈️', color: '#14B8A6' },
  { id: 'other_expense', name: '其他支出', icon: '📦', color: '#6B7280' }
];

export const getCategoryById = (id) => {
  const all = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];
  return all.find(cat => cat.id === id);
};

export const getCategoryName = (id) => {
  const cat = getCategoryById(id);
  return cat ? cat.name : id;
};
