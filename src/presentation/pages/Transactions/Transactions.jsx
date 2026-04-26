import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccounts, useApp } from '../../providers/AppProvider';
import { Header } from '../../components/layout/Header';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card, Button, Modal, Input, Select, DatePicker, EmptyState } from '../../components/common';
import { transactionRepository } from '../../../data/repositories/transactionRepository';
import { accountRepository } from '../../../data/repositories/accountRepository';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../../../core/constants/categories';
import { formatCurrency, formatDate, parseAmount } from '../../../core/utils/formatters';
import { validateTransaction } from '../../../core/utils/validators';
import styles from './Transactions.module.css';

export function Transactions() {
  const navigate = useNavigate();
  const { accounts, transactions, refreshAccounts, refreshTransactions } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    category: '',
    accountId: '',
    targetAccountId: '',
    note: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [errors, setErrors] = useState({});
  const [deleteModal, setDeleteModal] = useState({ show: false, transaction: null });
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');

  const allCategories = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

  const filteredTransactions = useMemo(() => {
    let filtered = [...transactions];

    if (filterType !== 'all') {
      filtered = filtered.filter(t => t.type === filterType);
    }

    if (filterCategory !== 'all') {
      filtered = filtered.filter(t => t.category === filterCategory);
    }

    return filtered.sort((a, b) => b.date - a.date);
  }, [transactions, filterType, filterCategory]);

  const handleOpenModal = () => {
    setFormData({
      type: 'expense',
      amount: '',
      category: '',
      accountId: accounts.length > 0 ? accounts[0].id : '',
      targetAccountId: '',
      note: '',
      date: new Date().toISOString().split('T')[0]
    });
    setErrors({});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleTypeChange = (type) => {
    setFormData(prev => ({
      ...prev,
      type,
      category: ''
    }));
  };

  const handleSubmit = async () => {
    const validation = validateTransaction(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    try {
      const transactionData = {
        type: formData.type,
        amount: parseAmount(formData.amount),
        category: formData.category,
        accountId: formData.accountId,
        note: formData.note,
        date: new Date(formData.date).getTime(),
        targetAccountId: formData.type === 'transfer' ? formData.targetAccountId : null
      };

      await transactionRepository.create(transactionData);

      const allTransactions = await transactionRepository.getAll();
      await accountRepository.recalculateAllBalances(allTransactions);

      await refreshTransactions();
      await refreshAccounts();
      handleCloseModal();
    } catch (error) {
      console.error('Failed to save transaction:', error);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.transaction) return;

    try {
      await transactionRepository.delete(deleteModal.transaction.id);

      const allTransactions = await transactionRepository.getAll();
      await accountRepository.recalculateAllBalances(allTransactions);

      await refreshTransactions();
      await refreshAccounts();
      setDeleteModal({ show: false, transaction: null });
    } catch (error) {
      console.error('Failed to delete transaction:', error);
    }
  };

  const getCategoryIcon = (categoryId, type) => {
    const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    return categories.find(c => c.id === categoryId)?.icon;
  };

  const getCategoryName = (categoryId, type) => {
    const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    return categories.find(c => c.id === categoryId)?.name || categoryId;
  };

  const getAccountName = (accountId) => {
    return accounts.find(a => a.id === accountId)?.name || '-';
  };

  return (
    <>
      <Header
        title="交易记录"
        subtitle={`共 ${filteredTransactions.length} 条记录`}
        actions={<Button onClick={handleOpenModal} icon="➕">记一笔</Button>}
      />
      <PageContainer>
        <div className={styles.transactionsPage}>
          <Card className={styles.filters}>
            <div className={styles.filterGroup}>
              <Select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                options={[
                  { value: 'all', label: '全部类型' },
                  { value: 'income', label: '💰 收入' },
                  { value: 'expense', label: '💸 支出' },
                  { value: 'transfer', label: '🔄 转账' }
                ]}
              />
              <Select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                options={[
                  { value: 'all', label: '全部分类' },
                  ...allCategories.map(c => ({ value: c.id, label: `${c.icon} ${c.name}` }))
                ]}
              />
            </div>
          </Card>

          {filteredTransactions.length > 0 ? (
            <Card padding="none">
              <div className={styles.transactionList}>
                {filteredTransactions.map(t => (
                  <div key={t.id} className={styles.transactionItem}>
                    <div className={styles.transactionIcon}>
                      {getCategoryIcon(t.category, t.type)}
                    </div>
                    <div className={styles.transactionInfo}>
                      <span className={styles.transactionCategory}>
                        {getCategoryName(t.category, t.type)}
                      </span>
                      <span className={styles.transactionAccount}>
                        {getAccountName(t.accountId)}
                        {t.type === 'transfer' && ` → ${getAccountName(t.targetAccountId)}`}
                      </span>
                      {t.note && <span className={styles.transactionNote}>{t.note}</span>}
                    </div>
                    <div className={styles.transactionRight}>
                      <span className={[styles.transactionAmount, styles[t.type]].join(' ')}>
                        {t.type === 'income' ? '+' : t.type === 'expense' ? '-' : ''}{formatCurrency(t.amount)}
                      </span>
                      <span className={styles.transactionDate}>
                        {formatDate(t.date, 'date')}
                      </span>
                      <button
                        className={styles.deleteBtn}
                        onClick={() => setDeleteModal({ show: true, transaction: t })}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ) : (
            <EmptyState
              icon="💳"
              title="暂无交易记录"
              description="开始记录您的每一笔收支"
              actionLabel="记一笔"
              action={handleOpenModal}
            />
          )}
        </div>

        <Modal
          isOpen={showModal}
          onClose={handleCloseModal}
          title="记一笔"
          size="md"
        >
          <div className={styles.form}>
            <div className={styles.typeSelector}>
              <button
                className={[styles.typeBtn, formData.type === 'expense' ? styles.active : ''].join(' ')}
                onClick={() => handleTypeChange('expense')}
                type="button"
              >
                💸 支出
              </button>
              <button
                className={[styles.typeBtn, formData.type === 'income' ? styles.active : ''].join(' ')}
                onClick={() => handleTypeChange('income')}
                type="button"
              >
                💰 收入
              </button>
              <button
                className={[styles.typeBtn, formData.type === 'transfer' ? styles.active : ''].join(' ')}
                onClick={() => handleTypeChange('transfer')}
                type="button"
              >
                🔄 转账
              </button>
            </div>

            <Input
              label="金额"
              type="number"
              value={formData.amount}
              onChange={(e) => handleInputChange('amount', e.target.value)}
              error={errors.amount}
              placeholder="0.00"
              icon="¥"
            />

            <Select
              label="分类"
              value={formData.category}
              onChange={(e) => handleInputChange('category', e.target.value)}
              options={(formData.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES)
                .map(c => ({ value: c.id, label: `${c.icon} ${c.name}` }))}
              error={errors.category}
              placeholder="选择分类"
            />

            <Select
              label="账户"
              value={formData.accountId}
              onChange={(e) => handleInputChange('accountId', e.target.value)}
              options={accounts.map(a => ({ value: a.id, label: a.name }))}
              error={errors.accountId}
              placeholder="选择账户"
            />

            {formData.type === 'transfer' && (
              <Select
                label="转入账户"
                value={formData.targetAccountId}
                onChange={(e) => handleInputChange('targetAccountId', e.target.value)}
                options={accounts.filter(a => a.id !== formData.accountId).map(a => ({ value: a.id, label: a.name }))}
                error={errors.targetAccountId}
                placeholder="选择转入账户"
              />
            )}

            <Input
              label="备注"
              value={formData.note}
              onChange={(e) => handleInputChange('note', e.target.value)}
              placeholder="添加备注..."
            />

            <DatePicker
              label="日期"
              value={formData.date}
              onChange={(e) => handleInputChange('date', e.target.value)}
              error={errors.date}
            />

            <div className={styles.formActions}>
              <Button variant="secondary" onClick={handleCloseModal}>取消</Button>
              <Button onClick={handleSubmit}>保存</Button>
            </div>
          </div>
        </Modal>

        <Modal
          isOpen={deleteModal.show}
          onClose={() => setDeleteModal({ show: false, transaction: null })}
          title="删除记录"
          size="sm"
        >
          <p>确定要删除这条交易记录吗？此操作不可撤销。</p>
          <div className={styles.deleteActions}>
            <Button variant="secondary" onClick={() => setDeleteModal({ show: false, transaction: null })}>取消</Button>
            <Button variant="danger" onClick={handleDelete}>删除</Button>
          </div>
        </Modal>
      </PageContainer>
    </>
  );
}
