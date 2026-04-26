import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../providers/AppProvider';
import { Header } from '../../components/layout/Header';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card, StatCard, Button } from '../../components/common';
import { TrendChart, CategoryPieChart } from '../../components/charts';
import { formatCurrency, formatDate, getDateRange } from '../../../core/utils/formatters';
import { getCategoryName, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../../core/constants/categories';
import { getAccountTypeName } from '../../../core/constants/accountTypes';
import styles from './Dashboard.module.css';

export function Dashboard() {
  const navigate = useNavigate();
  const { accounts, transactions } = useApp();

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const monthlyStats = useMemo(() => {
    const range = getDateRange('month');
    const monthTrans = transactions.filter(t => t.date >= range.start && t.date <= range.end);

    const income = monthTrans
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expense = monthTrans
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return { income, expense, balance: income - expense };
  }, [transactions]);

  const totalBalance = useMemo(() => {
    return accounts.reduce((sum, acc) => sum + acc.balance, 0);
  }, [accounts]);

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => b.date - a.date)
      .slice(0, 5);
  }, [transactions]);

  const monthlyTrend = useMemo(() => {
    const months = [];
    const incomeData = [];
    const expenseData = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const range = {
        start: new Date(date.getFullYear(), date.getMonth(), 1).getTime(),
        end: new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999).getTime()
      };

      months.push(`${date.getMonth() + 1}月`);

      const monthTrans = transactions.filter(t => t.date >= range.start && t.date <= range.end);
      incomeData.push(monthTrans.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0));
      expenseData.push(monthTrans.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0));
    }

    return { labels: months, incomeData, expenseData };
  }, [transactions]);

  const expenseByCategory = useMemo(() => {
    const range = getDateRange('month');
    const expenseMap = {};

    transactions
      .filter(t => t.type === 'expense' && t.date >= range.start && t.date <= range.end)
      .forEach(t => {
        expenseMap[t.category] = (expenseMap[t.category] || 0) + t.amount;
      });

    return expenseMap;
  }, [transactions]);

  const handleQuickAdd = () => {
    navigate('/transactions/new');
  };

  return (
    <>
      <Header
        title="首页"
        subtitle={`${now.getMonth() + 1}月收支概览`}
      />
      <PageContainer>
        <div className={styles.dashboard}>
          <div className={styles.quickActions}>
            <Button onClick={handleQuickAdd} icon="✏️" size="lg">
              快速记账
            </Button>
          </div>

          <div className={styles.statsGrid}>
            <StatCard
              icon="💰"
              label="总资产"
              value={formatCurrency(totalBalance)}
              color="#4F46E5"
            />
            <StatCard
              icon="📈"
              label="本月收入"
              value={formatCurrency(monthlyStats.income)}
              color="#10B981"
            />
            <StatCard
              icon="📉"
              label="本月支出"
              value={formatCurrency(monthlyStats.expense)}
              color="#EF4444"
            />
            <StatCard
              icon="💵"
              label="本月结余"
              value={formatCurrency(monthlyStats.balance)}
              color={monthlyStats.balance >= 0 ? '#10B981' : '#EF4444'}
            />
          </div>

          <div className={styles.chartsSection}>
            <Card title="收支趋势" className={styles.chartCard}>
              <TrendChart
                labels={monthlyTrend.labels}
                incomeData={monthlyTrend.incomeData}
                expenseData={monthlyTrend.expenseData}
                height={280}
              />
            </Card>

            <Card title="支出分类" className={styles.chartCard}>
              {Object.keys(expenseByCategory).length > 0 ? (
                <CategoryPieChart
                  categoryData={expenseByCategory}
                  height={280}
                />
              ) : (
                <div className={styles.emptyChart}>暂无支出数据</div>
              )}
            </Card>
          </div>

          <Card title="最近交易" extra={<Button variant="ghost" size="sm" onClick={() => navigate('/transactions')}>查看全部</Button>}>
            {recentTransactions.length > 0 ? (
              <div className={styles.transactionList}>
                {recentTransactions.map(t => (
                  <div key={t.id} className={styles.transactionItem}>
                    <div className={styles.transactionIcon}>
                      {t.type === 'income'
                        ? INCOME_CATEGORIES.find(c => c.id === t.category)?.icon
                        : EXPENSE_CATEGORIES.find(c => c.id === t.category)?.icon}
                    </div>
                    <div className={styles.transactionInfo}>
                      <span className={styles.transactionCategory}>
                        {getCategoryName(t.category)}
                      </span>
                      <span className={styles.transactionDate}>
                        {formatDate(t.date, 'short')}
                      </span>
                    </div>
                    <span className={[styles.transactionAmount, styles[t.type]].join(' ')}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>暂无交易记录</div>
            )}
          </Card>
        </div>
      </PageContainer>
    </>
  );
}
