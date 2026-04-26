import { storageService, STORES } from '../../core/services/storageService';
import { Account, createAccount } from '../models/Account';

export const accountRepository = {
  async getAll() {
    const accounts = await storageService.getAll(STORES.ACCOUNTS);
    return accounts.filter(a => !a.isArchived);
  },

  async getById(id) {
    return await storageService.getById(STORES.ACCOUNTS, id);
  },

  async create(data) {
    const account = createAccount(data);
    await storageService.add(STORES.ACCOUNTS, account);
    return account;
  },

  async update(id, data) {
    const existing = await storageService.getById(STORES.ACCOUNTS, id);
    if (!existing) throw new Error('Account not found');

    const updated = {
      ...existing,
      ...data,
      updatedAt: Date.now()
    };

    await storageService.update(STORES.ACCOUNTS, updated);
    return updated;
  },

  async delete(id) {
    const existing = await storageService.getById(STORES.ACCOUNTS, id);
    if (!existing) throw new Error('Account not found');

    await storageService.update(STORES.ACCOUNTS, {
      ...existing,
      isArchived: true,
      updatedAt: Date.now()
    });
  },

  async getByType(type) {
    return await storageService.getByIndex(STORES.ACCOUNTS, 'type', type);
  },

  async recalculateBalance(accountId, transactions) {
    const account = await storageService.getById(STORES.ACCOUNTS, accountId);
    if (!account) throw new Error('Account not found');

    const accountTransactions = transactions.filter(t => t.accountId === accountId);

    let balance = account.initialBalance;
    accountTransactions.forEach(t => {
      if (t.type === 'income') {
        balance += t.amount;
      } else if (t.type === 'expense') {
        balance -= t.amount;
      }
    });

    const updated = {
      ...account,
      balance,
      updatedAt: Date.now()
    };

    await storageService.update(STORES.ACCOUNTS, updated);
    return updated;
  },

  async recalculateAllBalances(transactions) {
    const accounts = await this.getAll();
    const updatedAccounts = [];

    for (const account of accounts) {
      const updated = await this.recalculateBalance(account.id, transactions);
      updatedAccounts.push(updated);
    }

    return updatedAccounts;
  },

  async getTotalBalance() {
    const accounts = await this.getAll();
    return accounts.reduce((sum, acc) => sum + acc.balance, 0);
  }
};
