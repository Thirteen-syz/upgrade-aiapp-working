import { v4 as uuidv4 } from 'uuid';

export class Transaction {
  constructor(data = {}) {
    this.id = data.id || uuidv4();
    this.type = data.type || 'expense';
    this.amount = parseFloat(data.amount) || 0;
    this.category = data.category || '';
    this.accountId = data.accountId || '';
    this.targetAccountId = data.targetAccountId || null;
    this.note = data.note || '';
    this.receiptImage = data.receiptImage || null;
    this.date = data.date || Date.now();
    this.createdAt = data.createdAt || Date.now();
    this.updatedAt = data.updatedAt || Date.now();
  }

  isIncome() {
    return this.type === 'income';
  }

  isExpense() {
    return this.type === 'expense';
  }

  isTransfer() {
    return this.type === 'transfer';
  }

  getDisplayAmount() {
    if (this.type === 'income') {
      return '+' + this.amount;
    } else if (this.type === 'expense') {
      return '-' + this.amount;
    }
    return this.amount.toString();
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      amount: this.amount,
      category: this.category,
      accountId: this.accountId,
      targetAccountId: this.targetAccountId,
      note: this.note,
      receiptImage: this.receiptImage,
      date: this.date,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }

  static fromJSON(json) {
    return new Transaction(json);
  }
}

export const createTransaction = (data) => {
  const transaction = new Transaction(data);
  return transaction.toJSON();
};
