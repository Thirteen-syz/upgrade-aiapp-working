export const validateRequired = (value) => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  return true;
};

export const validateAmount = (value) => {
  if (value === null || value === undefined || value === '') return false;
  const num = parseFloat(value);
  return !isNaN(num) && num >= 0;
};

export const validatePositiveNumber = (value) => {
  if (value === null || value === undefined || value === '') return false;
  const num = parseFloat(value);
  return !isNaN(num) && num > 0;
};

export const validateEmail = (email) => {
  if (!email) return true;
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validateLength = (value, min, max) => {
  if (!value) return false;
  const len = value.toString().length;
  if (min !== undefined && len < min) return false;
  if (max !== undefined && len > max) return false;
  return true;
};

export const validateAccount = (data) => {
  const errors = {};

  if (!validateRequired(data.name)) {
    errors.name = '请输入账户名称';
  } else if (!validateLength(data.name, 1, 50)) {
    errors.name = '账户名称长度应在1-50个字符之间';
  }

  if (!validateRequired(data.type)) {
    errors.type = '请选择账户类型';
  }

  if (!validateAmount(data.initialBalance)) {
    errors.initialBalance = '请输入有效的初始余额';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateTransaction = (data) => {
  const errors = {};

  if (!validateAmount(data.amount)) {
    errors.amount = '请输入有效的金额';
  }

  if (!validateRequired(data.type)) {
    errors.type = '请选择交易类型';
  }

  if (!validateRequired(data.accountId)) {
    errors.accountId = '请选择账户';
  }

  if (data.type === 'transfer' && !data.targetAccountId) {
    errors.targetAccountId = '请选择转入账户';
  }

  if (data.type === 'transfer' && data.accountId === data.targetAccountId) {
    errors.targetAccountId = '转入账户不能与转出账户相同';
  }

  if (!validateRequired(data.category)) {
    errors.category = '请选择分类';
  }

  if (!validateRequired(data.date)) {
    errors.date = '请选择日期';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateBudget = (data) => {
  const errors = {};

  if (!validateRequired(data.category)) {
    errors.category = '请选择分类';
  }

  if (!validatePositiveNumber(data.amount)) {
    errors.amount = '请输入有效的预算金额';
  }

  if (!validateRequired(data.month)) {
    errors.month = '请选择月份';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const sanitizeInput = (str) => {
  if (!str) return '';
  return str.replace(/[<>]/g, '');
};
