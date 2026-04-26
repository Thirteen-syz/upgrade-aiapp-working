export const ProductModel = {
  id: '',
  name: '',
  category: '',
  description: '',
  price: 0,
  features: [],
  specifications: {},
  advantages: [],
  disadvantages: [],
  targetCustomers: [],
  competitiveScore: 0,
  marketShare: 0,
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

export const createProduct = (data) => ({
  ...ProductModel,
  ...data,
  id: data.id || '',
  createdAt: data.createdAt || Date.now(),
  updatedAt: data.updatedAt || Date.now(),
});

export const validateProduct = (product) => {
  const errors = [];
  if (!product.name) errors.push('产品名称不能为空');
  if (!product.category) errors.push('产品分类不能为空');
  return errors;
};

export const calculateProductScore = (product) => {
  let score = 50;
  if (product.advantages && product.advantages.length > 0) {
    score += product.advantages.length * 5;
  }
  if (product.disadvantages && product.disadvantages.length > 0) {
    score -= product.disadvantages.length * 3;
  }
  if (product.marketShare > 20) {
    score += 10;
  } else if (product.marketShare > 10) {
    score += 5;
  }
  return Math.min(100, Math.max(0, score));
};