import { v4 as uuidv4 } from 'uuid';

export class Account {
  constructor(data = {}) {
    this.id = data.id || uuidv4();
    this.name = data.name || '';
    this.type = data.type || 'cash';
    this.balance = parseFloat(data.balance) || 0;
    this.initialBalance = parseFloat(data.initialBalance) || 0;
    this.color = data.color || '#4F46E5';
    this.icon = data.icon || '💵';
    this.isArchived = data.isArchived || false;
    this.createdAt = data.createdAt || Date.now();
    this.updatedAt = data.updatedAt || Date.now();
  }

  updateBalance(newBalance) {
    this.balance = newBalance;
    this.updatedAt = Date.now();
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      balance: this.balance,
      initialBalance: this.initialBalance,
      color: this.color,
      icon: this.icon,
      isArchived: this.isArchived,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }

  static fromJSON(json) {
    return new Account(json);
  }
}

export const createAccount = (data) => {
  const account = new Account(data);
  return account.toJSON();
};
