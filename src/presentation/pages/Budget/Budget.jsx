import { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../providers/AppProvider';
import { Header } from '../../components/layout/Header';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card, Button, Modal, Input, Select, EmptyState } from '../../components/common';
import { BudgetProgressCard } from '../../components/charts';
import { EXPENSE_CATEGORIES } from '../../../core/constants/categories';
import { formatCurrency } from '../../../core/utils/formatters';
import { validateBudget } from '../../../core/utils/validators';
import styles from './Budget.module.css';

export function Budget() {
  const { budgets, transactions, refreshBudgets } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [formData, setFormData] = useState({
    category: '',
    amount: ''
  });
  const [errors, setErrors] = useState({});
  const [deleteModal, setDeleteModal] = useState({ show: false, budget: null });
  const [budgetSummary, setBudgetSummary] = useState({
    budgets: [],
    totalBudget: 0,
    totalSpent: 0,
    totalRemaining: 0,
    overBudgetCount: 0,
    warningCount: 0
  });

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  useEffect(() => {
    const calculateBudgetSummary = () => {
      const monthBudgets = (budgets || []).filter(b => b.month === currentMonth);

      const budgetsWithSpent = monthBudgets.map(budget => {
        const spent = (transactions || [])
          .filter(t => {
            return t.category === budget.category &&
                   t.type === 'expense' &&
                   t.date >= budget.getMonthStart &&
                   t.date <= budget.getMonthEnd;
          })
          .reduce((sum, t) => sum + t.amount, 0);

        return {
          ...budget,
          spent,
          remaining: budget.amount - spent,
          percent: budget.amount > 0 ? Math.min((spent / budget.amount) * 100, 100) : 0
        };
      });

      const totalBudget = budgetsWithSpent.reduce((sum, b) => sum + b.amount, 0);
      const totalSpent = budgetsWithSpent.reduce((sum, b) => sum + b.spent, 0);
      const overBudgetCount = budgetsWithSpent.filter(b => b.percent >= 100).length;
      const warningCount = budgetsWithSpent.filter(b => b.percent >= 80 && b.percent < 100).length;

      setBudgetSummary({
        budgets: budgetsWithSpent,
        totalBudget,
        totalSpent,
        totalRemaining: totalBudget - totalSpent,
        overBudgetCount,
        warningCount
      });
    };

    calculateBudgetSummary();
  }, [budgets, transactions, currentMonth]);

  const handleOpenModal = (budget = null) => {
    if (budget) {
      setEditingBudget(budget);
      setFormData({
        category: budget.category,
        amount: budget.amount.toString()
      });
    } else {
      setEditingBudget(null);
      setFormData({
        category: '',
        amount: ''
      });
    }
    setErrors({});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingBudget(null);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async () => {
    const validation = validateBudget({ ...formData, month: currentMonth });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    try {
      const { storageService, STORES } = await import('../../../core/services/storageService');
      const { createBudget } = await import('../../../data/models/Budget');
      const { v4: uuidv4 } = await import('uuid');

      const existing = await storageService.getAll(STORES.BUDGETS);
      const found = existing.find(b => b.month === currentMonth && b.category === formData.category);

      if (found) {
        await storageService.update(STORES.BUDGETS, {
          ...found,
          amount: parseFloat(formData.amount),
          updatedAt: Date.now()
        });
      } else {
        const budget = createBudget({
          category: formData.category,
          amount: parseFloat(formData.amount),
          month: currentMonth
        });
        await storageService.add(STORES.BUDGETS, budget);
      }

      await refreshBudgets();
      handleCloseModal();
    } catch (error) {
      console.error('Failed to save budget:', error);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.budget) return;

    try {
      const { storageService, STORES } = await import('../../../core/services/storageService');
      await storageService.delete(STORES.BUDGETS, deleteModal.budget.id);
      await refreshBudgets();
      setDeleteModal({ show: false, budget: null });
    } catch (error) {
      console.error('Failed to delete budget:', error);
    }
  };

  return (
    <>
      <Header
        title="预算管理"
        subtitle={`${now.getMonth() + 1}月预算执行情况`}
        actions={<Button onClick={() => handleOpenModal()} icon="➕">设置预算</Button>}
      />
      <PageContainer>
        <div className={styles.budgetPage}>
          <Card className={styles.summaryCard}>
            <div className={styles.summaryGrid}>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>预算总额</span>
                <span className={styles.summaryValue}>{formatCurrency(budgetSummary.totalBudget)}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>已花费</span>
                <span className={[styles.summaryValue, styles.expense].join(' ')}>
                  {formatCurrency(budgetSummary.totalSpent)}
                </span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>剩余可用</span>
                <span className={[styles.summaryValue, budgetSummary.totalRemaining >= 0 ? styles.income : styles.expense].join(' ')}>
                  {formatCurrency(budgetSummary.totalRemaining)}
                </span>
              </div>
            </div>
            {budgetSummary.overBudgetCount > 0 && (
              <div className={styles.warningBanner}>
                ⚠️ 有 {budgetSummary.overBudgetCount} 个分类超出预算
              </div>
            )}
          </Card>

          {budgetSummary.budgets.length > 0 ? (
            <div className={styles.budgetGrid}>
              {budgetSummary.budgets.map(budget => {
                const category = EXPENSE_CATEGORIES.find(c => c.id === budget.category);
                return (
                  <div key={budget.id} className={styles.budgetItem}>
                    <BudgetProgressCard
                      category={category?.name || budget.category}
                      icon={category?.icon}
                      budget={budget.amount}
                      spent={budget.spent}
                      color={category?.color}
                    />
                    <button
                      className={styles.deleteBtn}
                      onClick={() => setDeleteModal({ show: true, budget })}
                    >
                      🗑️
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon="🎯"
              title="暂无预算"
              description="设置每月的支出预算，帮助您更好地控制消费"
              actionLabel="设置预算"
              action={() => handleOpenModal()}
            />
          )}
        </div>

        <Modal
          isOpen={showModal}
          onClose={handleCloseModal}
          title="设置预算"
        >
          <div className={styles.form}>
            <Select
              label="支出分类"
              value={formData.category}
              onChange={(e) => handleInputChange('category', e.target.value)}
              options={EXPENSE_CATEGORIES.map(c => ({ value: c.id, label: `${c.icon} ${c.name}` }))}
              error={errors.category}
              placeholder="选择分类"
            />
            <Input
              label="预算金额"
              type="number"
              value={formData.amount}
              onChange={(e) => handleInputChange('amount', e.target.value)}
              error={errors.amount}
              placeholder="0.00"
              icon="¥"
            />
            <div className={styles.formActions}>
              <Button variant="secondary" onClick={handleCloseModal}>取消</Button>
              <Button onClick={handleSubmit}>保存</Button>
            </div>
          </div>
        </Modal>

        <Modal
          isOpen={deleteModal.show}
          onClose={() => setDeleteModal({ show: false, budget: null })}
          title="删除预算"
          size="sm"
        >
          <p>确定要删除这个预算设置吗？</p>
          <div className={styles.deleteActions}>
            <Button variant="secondary" onClick={() => setDeleteModal({ show: false, budget: null })}>取消</Button>
            <Button variant="danger" onClick={handleDelete}>删除</Button>
          </div>
        </Modal>
      </PageContainer>
    </>
  );
}
