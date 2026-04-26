import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { ScoreBadge } from '../../components/common/ScoreBadge';
import { PieChartComponent } from '../../components/charts/PieChart';
import { BarChart } from '../../components/charts/BarChart';
import { colors } from '../../../core/constants/theme';
import customerRepository from '../../../data/repositories/customerRepository';

const CustomerValue评估 = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [customersData, statsData] = await Promise.all([
        customerRepository.getAll(),
        customerRepository.getStats(),
      ]);
      setCustomers(customersData);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <PageContainer title="客户价值评估">
        <div style={{ textAlign: 'center', padding: '32px', color: colors.textLight }}>
          加载中...
        </div>
      </PageContainer>
    );
  }

  const sortedByValue = [...customers].sort((a, b) => (b.potentialValue || 0) - (a.potentialValue || 0));

  const valueLevelData = [
    { name: '高价值', value: stats?.byValueLevel?.high || 0, fill: colors.secondary },
    { name: '中价值', value: stats?.byValueLevel?.medium || 0, fill: colors.accent },
    { name: '低价值', value: stats?.byValueLevel?.low || 0, fill: colors.textLight },
  ].filter(d => d.value > 0);

  const industryData = {};
  customers.forEach(c => {
    if (!industryData[c.industry]) {
      industryData[c.industry] = 0;
    }
    industryData[c.industry] += c.potentialValue || 0;
  });

  const industryChartData = Object.entries(industryData).map(([name, value]) => ({
    name,
    value,
    fill: colors.primary
  }));

  const statusData = [
    { name: '潜在客户', value: stats?.byStatus?.potential || 0, fill: colors.primary },
    { name: '活跃客户', value: stats?.byStatus?.active || 0, fill: colors.secondary },
    { name: '成交客户', value: stats?.byStatus?.won || 0, fill: colors.accent },
    { name: '流失客户', value: stats?.byStatus?.lost || 0, fill: colors.danger },
  ].filter(d => d.value > 0);

  const totalValue = customers.reduce((sum, c) => sum + (c.potentialValue || 0), 0);
  const avgValue = customers.length > 0 ? Math.round(totalValue / customers.length) : 0;

  return (
    <PageContainer
      title="客户价值评估"
      subtitle="客户群体价值分析"
      showBack
      onBack={() => navigate('/customer')}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          <Card padding="md">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 700, color: colors.primary }}>
                {customers.length}
              </div>
              <div style={{ fontSize: '14px', color: colors.textLight, marginTop: '4px' }}>
                客户总数
              </div>
            </div>
          </Card>
          <Card padding="md">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 700, color: colors.secondary }}>
                {avgValue}
              </div>
              <div style={{ fontSize: '14px', color: colors.textLight, marginTop: '4px' }}>
                平均价值
              </div>
            </div>
          </Card>
        </div>

        <Card title="客户价值分布" padding="md">
          {valueLevelData.length > 0 ? (
            <PieChartComponent
              data={valueLevelData}
              height={200}
              showPercent={true}
            />
          ) : (
            <div style={{ textAlign: 'center', padding: '32px', color: colors.textLight }}>
              暂无数据
            </div>
          )}
        </Card>

        <Card title="客户状态分布" padding="md">
          {statusData.length > 0 ? (
            <BarChart
              data={statusData}
              xKey="name"
              yKeys={['value']}
              height={200}
            />
          ) : (
            <div style={{ textAlign: 'center', padding: '32px', color: colors.textLight }}>
              暂无数据
            </div>
          )}
        </Card>

        <Card title="行业价值分布" padding="md">
          {industryChartData.length > 0 ? (
            <BarChart
              data={industryChartData}
              xKey="name"
              yKeys={['value']}
              height={200}
              horizontal={true}
            />
          ) : (
            <div style={{ textAlign: 'center', padding: '32px', color: colors.textLight }}>
              暂无数据
            </div>
          )}
        </Card>

        <Card title="高价值客户 TOP 10" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {sortedByValue.slice(0, 10).map((customer, idx) => (
              <div 
                key={customer.id}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  padding: '8px',
                  backgroundColor: idx < 3 ? `${colors.secondary}08` : 'transparent',
                  borderRadius: '8px'
                }}
              >
                <span style={{ 
                  fontSize: '16px', 
                  fontWeight: 700, 
                  color: idx < 3 ? colors.secondary : colors.textLight,
                  width: '28px',
                  textAlign: 'center'
                }}>
                  {idx + 1}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', color: colors.text, fontWeight: 500 }}>
                    {customer.name}
                  </div>
                  <div style={{ fontSize: '12px', color: colors.textLight }}>
                    {customer.industry}
                  </div>
                </div>
                <ScoreBadge score={customer.potentialValue || 0} size="sm" />
              </div>
            ))}
            {sortedByValue.length === 0 && (
              <div style={{ textAlign: 'center', padding: '16px', color: colors.textLight }}>
                暂无客户数据
              </div>
            )}
          </div>
        </Card>

        <Card title="价值评估总结" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{
              padding: '12px',
              backgroundColor: `${colors.primary}08`,
              borderRadius: '8px',
              borderLeft: `4px solid ${colors.primary}`
            }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: colors.text, marginBottom: '4px' }}>
                总体评估
              </div>
              <div style={{ fontSize: '14px', color: colors.textLight }}>
                {customers.length === 0 
                  ? '暂无客户数据' 
                  : `您的客户组合整体价值评估为 ${avgValue} 分，${stats?.byValueLevel?.high || 0} 个高价值客户带来主要业务增长机会`}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ flex: 1, padding: '12px', backgroundColor: colors.background, borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: colors.textLight }}>高价值客户</div>
                <div style={{ fontSize: '20px', fontWeight: 600, color: colors.secondary }}>
                  {stats?.byValueLevel?.high || 0}
                </div>
              </div>
              <div style={{ flex: 1, padding: '12px', backgroundColor: colors.background, borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: colors.textLight }}>中价值客户</div>
                <div style={{ fontSize: '20px', fontWeight: 600, color: colors.accent }}>
                  {stats?.byValueLevel?.medium || 0}
                </div>
              </div>
              <div style={{ flex: 1, padding: '12px', backgroundColor: colors.background, borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: colors.textLight }}>低价值客户</div>
                <div style={{ fontSize: '20px', fontWeight: 600, color: colors.textLight }}>
                  {stats?.byValueLevel?.low || 0}
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </PageContainer>
  );
};

export default CustomerValue评估;