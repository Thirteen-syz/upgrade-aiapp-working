import { useState, useMemo } from 'react';
import { useApp } from '../../providers/AppProvider';
import { Header } from '../../components/layout/Header';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card, Select } from '../../components/common';
import { TrendChart, CategoryPieChart, ComparisonBarChart } from '../../components/charts';
import { formatCurrency, getDateRange } from '../../../core/utils/formatters';
import { getCategoryName, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../../core/constants/categories';
import styles from './Statistics.module.css';

export function Statistics() {
  const { accounts, transactions } = useApp();
  const [period, setPeriod] = useState('month');

  const periodRange = useMemo(() => getDateRange(period), [period]);

  const periodTransactions = useMemo(() => {
    return transactions.filter(t => t.date >= periodRange.start && t.date <= periodRange.end);
  }, [transactions, periodRange]);

  const income = useMemo(() => {
    return periodTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [periodTransactions]);

  const expense = useMemo(() => {
    return periodTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [periodTransactions]);

  const expenseByCategory = useMemo(() => {
    const map = {};
    periodTransactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return map;
  }, [periodTransactions]);

  const incomeByCategory = useMemo(() => {
    const map = {};
    periodTransactions
      .filter(t => t.type === 'income')
      .forEach(t => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return map;
  }, [periodTransactions]);

  const assetDistribution = useMemo(() => {
    const map = {};
    accounts.forEach(acc => {
      if (acc.balance > 0) {
        map[acc.name] = acc.balance;
      }
    });
    return map;
  }, [accounts]);

  const monthlyTrendData = useMemo(() => {
    const months = [];
    const incomeData = [];
    const expenseData = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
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

  return (
    <>
      <Header
        title="统计分析"
        subtitle="查看您的收支趋势与分布"
      />
      <PageContainer>
        <div className={styles.statisticsPage}>
          <Card className={styles.periodSelector}>
            <Select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              options={[
                { value: 'day', label: '今日' },
                { value: 'week', label: '本周' },
                { value: 'month', label: '本月' },
                { value: 'year', label: '本年' }
              ]}
            />
          </Card>

          <div className={styles.summaryCards}>
            <Card className={styles.summaryCard}>
              <div className={styles.summaryLabel}>收入</div>
              <div className={[styles.summaryValue, styles.income].join(' ')}>
                {formatCurrency(income)}
              </div>
            </Card>
            <Card className={styles.summaryCard}>
              <div className={styles.summaryLabel}>支出</div>
              <div className={[styles.summaryValue, styles.expense].join(' ')}>
                {formatCurrency(expense)}
              </div>
            </Card>
            <Card className={styles.summaryCard}>
              <div className={styles.summaryLabel}>结余</div>
              <div className={[styles.summaryValue, income - expense >= 0 ? styles.income : styles.expense].join(' ')}>
                {formatCurrency(income - expense)}
              </div>
            </Card>
          </div>

          <Card title="收支趋势">
            <TrendChart
              labels={monthlyTrendData.labels}
              incomeData={monthlyTrendData.incomeData}
              expenseData={monthlyTrendData.expenseData}
              height={300}
            />
          </Card>

          <div className={styles.chartsGrid}>
            <Card title="支出分类">
              {Object.keys(expenseByCategory).length > 0 ? (
                <CategoryPieChart categoryData={expenseByCategory} height={300} />
              ) : (
                <div className={styles.emptyChart}>暂无支出数据</div>
              )}
            </Card>

            <Card title="收入分类">
              {Object.keys(incomeByCategory).length > 0 ? (
                <CategoryPieChart categoryData={incomeByCategory} height={300} />
              ) : (
                <div className={styles.emptyChart}>暂无收入数据</div>
              )}
            </Card>
          </div>

          <Card title="资产分布">
            {Object.keys(assetDistribution).length > 0 ? (
              <CategoryPieChart categoryData={assetDistribution} height={300} />
            ) : (
              <div className={styles.emptyChart}>暂无资产数据</div>
            )}
          </Card>
        </div>
      </PageContainer>
    </>
  );
}
