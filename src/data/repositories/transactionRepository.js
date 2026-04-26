import { storageService, STORES } from '../../core/services/storageService';
import { Transaction, createTransaction } from '../models/Transaction';

export const transactionRepository = {
  async getAll() {
    return await storageService.getAll(STORES.TRANSACTIONS);
  },

  async getById(id) {
    return await storageService.getById(STORES.TRANSACTIONS, id);
  },

  async create(data) {
    const transaction = createTransaction(data);
    await storageService.add(STORES.TRANSACTIONS, transaction);
    return transaction;
  },

  async update(id, data) {
    const existing = await storageService.getById(STORES.TRANSACTIONS, id);
    if (!existing) throw new Error('Transaction not found');

    const updated = {
      ...existing,
      ...data,
      updatedAt: Date.now()
    };

    await storageService.update(STORES.TRANSACTIONS, updated);
    return updated;
  },

  async delete(id) {
    await storageService.delete(STORES.TRANSACTIONS, id);
  },

  async getByAccount(accountId) {
    return await storageService.getByIndex(STORES.TRANSACTIONS, 'accountId', accountId);
  },

  async getByCategory(category) {
    return await storageService.getByIndex(STORES.TRANSACTIONS, 'category', category);
  },

  async getByDateRange(startDate, endDate) {
    const all = await this.getAll();
    return all.filter(t => t.date >= startDate && t.date <= endDate);
  },

  async getByType(type) {
    return await storageService.getByIndex(STORES.TRANSACTIONS, 'type', type);
  },

  async getByMonth(year, month) {
    const start = new Date(year, month - 1, 1).getTime();
    const end = new Date(year, month, 0, 23, 59, 59, 999).getTime();
    return this.getByDateRange(start, end);
  },

  async getRecent(limit = 10) {
    const all = await this.getAll();
    return all.sort((a, b) => b.date - a.date).slice(0, limit);
  },

  async getIncomeByMonth(year, month) {
    const transactions = await this.getByMonth(year, month);
    return transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  },

  async getExpenseByMonth(year, month) {
    const transactions = await this.getByMonth(year, month);
    return transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  },

  async getExpenseByCategory(year, month) {
    const transactions = await this.getByMonth(year, month);
    const expenseMap = {};

    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        if (!expenseMap[t.category]) {
          expenseMap[t.category] = 0;
        }
        expenseMap[t.category] += t.amount;
      });

    return expenseMap;
  },

  async getIncomeByCategory(year, month) {
    const transactions = await this.getByMonth(year, month);
    const incomeMap = {};

    transactions
      .filter(t => t.type === 'income')
      .forEach(t => {
        if (!incomeMap[t.category]) {
          incomeMap[t.category] = 0;
        }
        incomeMap[t.category] += t.amount;
      });

    return incomeMap;
  },

  async deleteMultiple(ids) {
    for (const id of ids) {
      await this.delete(id);
    }
  },

  async getAllByMonth() {
    const all = await this.getAll();
    const monthlyData = {};

    all.forEach(t => {
      const date = new Date(t.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      if (!monthlyData[key]) {
        monthlyData[key] = { income: 0, expense: 0 };
      }

      if (t.type === 'income') {
        monthlyData[key].income += t.amount;
      } else if (t.type === 'expense') {
        monthlyData[key].expense += t.amount;
      }
    });

    return monthlyData;
  }
};
