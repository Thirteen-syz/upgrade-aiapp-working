export const ACCOUNT_TYPES = [
  { id: 'cash', name: '现金', icon: '💵', color: '#22C55E' },
  { id: 'bank_card', name: '银行卡', icon: '💳', color: '#3B82F6' },
  { id: 'credit_card', name: '信用卡', icon: '💳', color: '#EF4444' },
  { id: 'alipay', name: '支付宝', icon: '📱', color: '#1890FF' },
  { id: 'wechat', name: '微信', icon: '💬', color: '#07C160' },
  { id: 'investment', name: '投资账户', icon: '📈', color: '#8B5CF6' },
  { id: 'fund', name: '基金', icon: '📊', color: '#6366F1' },
  { id: 'insurance', name: '保险', icon: '🛡️', color: '#14B8A6' },
  { id: 'property', name: '房产', icon: '🏠', color: '#F59E0B' },
  { id: 'vehicle', name: '车辆', icon: '🚗', color: '#6B7280' },
  { id: 'other', name: '其他', icon: '📦', color: '#9CA3AF' }
];

export const getAccountTypeById = (id) => {
  return ACCOUNT_TYPES.find(type => type.id === id);
};

export const getAccountTypeName = (id) => {
  const type = getAccountTypeById(id);
  return type ? type.name : id;
};
