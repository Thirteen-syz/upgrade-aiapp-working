import * as XLSX from 'xlsx';
import { formatCurrency, formatDate } from '../utils/formatters';
import { getCategoryName } from '../constants/categories';
import { getAccountTypeName } from '../constants/accountTypes';

export const exportToCSV = (data, filename, headers) => {
  const csvRows = [];
  csvRows.push(headers.join(','));

  data.forEach(row => {
    const values = headers.map(header => {
      const value = row[header.key] || '';
      const escaped = String(value).replace(/"/g, '"');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  });

  const csvContent = csvRows.join('\n');
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
};

export const exportTransactionsToCSV = (transactions, accounts) => {
  const accountMap = accounts.reduce((acc, acc_) => {
    acc[acc_.id] = acc_;
    return acc;
  }, {});

  const headers = [
    { key: 'date', label: '日期' },
    { key: 'type', label: '类型' },
    { key: 'amount', label: '金额' },
    { key: 'category', label: '分类' },
    { key: 'accountName', label: '账户' },
    { key: 'note', label: '备注' }
  ];

  const data = transactions.map(t => ({
    date: formatDate(t.date),
    type: t.type === 'income' ? '收入' : t.type === 'expense' ? '支出' : '转账',
    amount: formatCurrency(t.amount),
    category: getCategoryName(t.category),
    accountName: accountMap[t.accountId]?.name || '-',
    note: t.note || ''
  }));

  exportToCSV(data, `transactions_${new Date().toISOString().split('T')[0]}`, headers);
};

export const exportAccountsToCSV = (accounts) => {
  const headers = [
    { key: 'name', label: '账户名称' },
    { key: 'type', label: '账户类型' },
    { key: 'balance', label: '余额' },
    { key: 'initialBalance', label: '初始余额' },
    { key: 'createdAt', label: '创建时间' }
  ];

  const data = accounts.map(a => ({
    name: a.name,
    type: getAccountTypeName(a.type),
    balance: formatCurrency(a.balance),
    initialBalance: formatCurrency(a.initialBalance),
    createdAt: formatDate(a.createdAt)
  }));

  exportToCSV(data, `accounts_${new Date().toISOString().split('T')[0]}`, headers);
};

export const exportToExcel = (data, filename, sheetName = 'Sheet1') => {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, `${filename}.xlsx`);
};

export const exportTransactionsToExcel = (transactions, accounts) => {
  const accountMap = accounts.reduce((acc, acc_) => {
    acc[acc_.id] = acc_;
    return acc;
  }, {});

  const data = transactions.map(t => ({
    '日期': formatDate(t.date),
    '类型': t.type === 'income' ? '收入' : t.type === 'expense' ? '支出' : '转账',
    '金额': t.amount,
    '分类': getCategoryName(t.category),
    '账户': accountMap[t.accountId]?.name || '-',
    '备注': t.note || ''
  }));

  exportToExcel(data, `transactions_${new Date().toISOString().split('T')[0]}`, '交易记录');
};

export const exportAccountsToExcel = (accounts) => {
  const data = accounts.map(a => ({
    '账户名称': a.name,
    '账户类型': getAccountTypeName(a.type),
    '余额': a.balance,
    '初始余额': a.initialBalance,
    '创建时间': formatDate(a.createdAt)
  }));

  exportToExcel(data, `accounts_${new Date().toISOString().split('T')[0]}`, '账户列表');
};

export const importFromCSV = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target.result;
        const lines = content.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());

        const data = [];
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.replace(/"/g, '').trim());
          const row = {};
          headers.forEach((header, index) => {
            row[header] = values[index] || '';
          });
          data.push(row);
        }

        resolve({ headers, data });
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
};
