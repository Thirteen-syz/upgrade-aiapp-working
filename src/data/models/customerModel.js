export const CustomerModel = {
  id: '',
  name: '',
  industry: '',
  size: '',
  description: '',
  contactPerson: '',
  contactEmail: '',
  contactPhone: '',
  address: '',
  keyDecisionMakers: [],
  currentNeeds: [],
  painPoints: [],
  budget: {},
  valueLevel: 'medium',
  potentialValue: 0,
  purchaseHistory: [],
  lastContactDate: null,
  status: 'potential',
  notes: '',
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

export const createCustomer = (data) => ({
  ...CustomerModel,
  ...data,
  id: data.id || '',
  createdAt: data.createdAt || Date.now(),
  updatedAt: data.updatedAt || Date.now(),
});

export const validateCustomer = (customer) => {
  const errors = [];
  if (!customer.name) errors.push('客户名称不能为空');
  if (!customer.industry) errors.push('客户行业不能为空');
  return errors;
};

export const calculateCustomerValue = (customer) => {
  let value = 50;
  
  if (customer.size === 'large') {
    value += 30;
  } else if (customer.size === 'medium') {
    value += 15;
  }
  
  if (customer.budget?.min && customer.budget?.max) {
    const avgBudget = (customer.budget.min + customer.budget.max) / 2;
    if (avgBudget > 1000000) {
      value += 20;
    } else if (avgBudget > 500000) {
      value += 10;
    }
  }
  
  const purchaseHistoryCount = customer.purchaseHistory?.length || 0;
  value += purchaseHistoryCount * 5;
  
  return Math.min(100, Math.max(0, value));
};

export const getValueLevel = (valueScore) => {
  if (valueScore >= 80) return 'high';
  if (valueScore >= 50) return 'medium';
  return 'low';
};