import { v4 as uuidv4 } from 'uuid';

export class Budget {
  constructor(data = {}) {
    this.id = data.id || uuidv4();
    this.category = data.category || '';
    this.amount = parseFloat(data.amount) || 0;
    this.month = data.month || '';
    this.createdAt = data.createdAt || Date.now();
    this.updatedAt = data.updatedAt || Date.now();
  }

  getSpent(transactions) {
    return transactions
      .filter(t => {
        return t.category === this.category &&
               t.type === 'expense' &&
               t.date >= this.getMonthStart() &&
               t.date <= this.getMonthEnd();
      })
      .reduce((sum, t) => sum + t.amount, 0);
  }

  getRemaining() {
    return this.amount - this.getSpent(arguments[0] || []);
  }

  getProgressPercent(transactions) {
    if (this.amount === 0) return 0;
    const spent = this.getSpent(transactions);
    return Math.min((spent / this.amount) * 100, 100);
  }

  isOverBudget(transactions) {
    return this.getSpent(transactions) > this.amount;
  }

  isWarning(transactions) {
    const percent = this.getProgressPercent(transactions);
    return percent >= 80 && percent < 100;
  }

  getMonthStart() {
    const [year, month] = this.month.split('-').map(Number);
    return new Date(year, month - 1, 1).getTime();
  }

  getMonthEnd() {
    const [year, month] = this.month.split('-').map(Number);
    return new Date(year, month, 0, 23, 59, 59, 999).getTime();
  }

  toJSON() {
    return {
      id: this.id,
      category: this.category,
      amount: this.amount,
      month: this.month,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }

  static fromJSON(json) {
    return new Budget(json);
  }
}

export const createBudget = (data) => {
  const budget = new Budget(data);
  return budget.toJSON();
};
