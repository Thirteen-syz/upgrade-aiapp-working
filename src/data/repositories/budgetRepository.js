import { storageService, STORES } from '../../core/services/storageService';
import { Budget, createBudget } from '../models/Budget';

export const budgetRepository = {
  async getAll() {
    return await storageService.getAll(STORES.BUDGETS);
  },

  async getById(id) {
    return await storageService.getById(STORES.BUDGETS, id);
  },

  async create(data) {
    const existing = await this.getByMonthAndCategory(data.month, data.category);
    if (existing) {
      return await this.update(existing.id, { amount: data.amount });
    }

    const budget = createBudget(data);
    await storageService.add(STORES.BUDGETS, budget);
    return budget;
  },

  async update(id, data) {
    const existing = await storageService.getById(STORES.BUDGETS, id);
    if (!existing) throw new Error('Budget not found');

    const updated = {
      ...existing,
      ...data,
      updatedAt: Date.now()
    };

    await storageService.update(STORES.BUDGETS, updated);
    return updated;
  },

  async delete(id) {
    await storageService.delete(STORES.BUDGETS, id);
  },

  async getByMonth(month) {
    const all = await this.getAll();
    return all.filter(b => b.month === month);
  },

  async getByCategory(category) {
    return await storageService.getByIndex(STORES.BUDGETS, 'category', category);
  },

  async getByMonthAndCategory(month, category) {
    const all = await this.getAll();
    return all.find(b => b.month === month && b.category === category);
  },

  async getWithSpent(month, transactions) {
    const budgets = await this.getByMonth(month);

    return budgets.map(budget => {
      const spent = transactions
        .filter(t => {
          return t.category === budget.category &&
                 t.type === 'expense' &&
                 t.date >= budget.getMonthStart() &&
                 t.date <= budget.getMonthEnd();
        })
        .reduce((sum, t) => sum + t.amount, 0);

      return {
        ...budget,
        spent,
        remaining: budget.amount - spent,
        percent: budget.amount > 0 ? Math.min((spent / budget.amount) * 100, 100) : 0
      };
    });
  },

  async deleteByMonth(month) {
    const budgets = await this.getByMonth(month);
    for (const budget of budgets) {
      await this.delete(budget.id);
    }
  },

  async getBudgetSummary(month, transactions) {
    const budgets = await this.getWithSpent(month, transactions);

    const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
    const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
    const overBudgetCount = budgets.filter(b => b.percent >= 100).length;
    const warningCount = budgets.filter(b => b.percent >= 80 && b.percent < 100).length;

    return {
      budgets,
      totalBudget,
      totalSpent,
      totalRemaining: totalBudget - totalSpent,
      overBudgetCount,
      warningCount
    };
  }
};
