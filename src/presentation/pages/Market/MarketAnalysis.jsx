import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { BarChart } from '../../components/charts/BarChart';
import { PieChartComponent } from '../../components/charts/PieChart';
import { RadarChartComponent } from '../../components/charts/RadarChart';
import { colors } from '../../../core/constants/theme';
import policyRepository from '../../../data/repositories/policyRepository';

const MarketAnalysis = () => {
  const navigate = useNavigate();
  const [policies, setPolicies] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [policiesData, statsData] = await Promise.all([
        policyRepository.getAll(),
        policyRepository.getStats(),
      ]);
      setPolicies(policiesData);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <PageContainer title="市场政策分析">
        <div style={{ textAlign: 'center', padding: '32px', color: colors.textLight }}>
          加载中...
        </div>
      </PageContainer>
    );
  }

  const activePolicies = policies.filter(p => p.status === 'active');
  const totalOpportunity = activePolicies.reduce((sum, p) => sum + (p.impact?.opportunity || 0), 0);
  const totalRisk = activePolicies.reduce((sum, p) => sum + (p.impact?.risk || 0), 0);

  const policyTypeData = [
    { name: '补贴政策', value: policies.filter(p => p.type === 'subsidy').length },
    { name: '税收政策', value: policies.filter(p => p.type === 'tax').length },
    { name: '法规', value: policies.filter(p => p.type === 'regulation').length },
    { name: '标准', value: policies.filter(p => p.type === 'standard').length },
  ].filter(d => d.value > 0);

  const opportunityByRegion = {};
  activePolicies.forEach(p => {
    const region = p.region || '全国';
    if (!opportunityByRegion[region]) {
      opportunityByRegion[region] = 0;
    }
    opportunityByRegion[region] += p.impact?.opportunity || 0;
  });

  const regionData = Object.entries(opportunityByRegion).map(([name, value]) => ({
    name,
    value,
    fill: colors.primary
  }));

  const topOpportunityPolicies = [...activePolicies]
    .sort((a, b) => (b.impact?.opportunity || 0) - (a.impact?.opportunity || 0))
    .slice(0, 5);

  const radarData = [
    { subject: '市场规模', value: Math.min(100, totalOpportunity * 2) },
    { subject: '政策支持', value: activePolicies.length * 5 + 30 },
    { subject: '增长潜力', value: Math.min(100, (totalOpportunity - totalRisk) * 3 + 50) },
    { subject: '竞争程度', value: Math.min(100, policies.length * 5) },
    { subject: '进入壁垒', value: 40 + Math.random() * 20 },
    { subject: '盈利能力', value: Math.min(100, (totalOpportunity - totalRisk) * 2 + 40) },
  ];

  return (
    <PageContainer
      title="市场政策分析"
      subtitle="政策环境与市场机会概览"
      showBack
      onBack={() => navigate('/market')}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          <Card padding="md">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 700, color: colors.primary }}>
                {activePolicies.length}
              </div>
              <div style={{ fontSize: '14px', color: colors.textLight, marginTop: '4px' }}>
                现行政策
              </div>
            </div>
          </Card>
          <Card padding="md">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 700, color: colors.secondary }}>
                +{totalOpportunity}
              </div>
              <div style={{ fontSize: '14px', color: colors.textLight, marginTop: '4px' }}>
                总机会得分
              </div>
            </div>
          </Card>
        </div>

        <Card title="市场机会雷达图" padding="md">
          <RadarChartComponent
            data={radarData}
            height={250}
            color={colors.primary}
          />
        </Card>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Card title="政策类型分布" padding="sm">
            {policyTypeData.length > 0 ? (
              <PieChartComponent
                data={policyTypeData}
                height={200}
                showPercent={true}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '32px', color: colors.textLight }}>
                暂无数据
              </div>
            )}
          </Card>

          <Card title="区域机会分布" padding="sm">
            {regionData.length > 0 ? (
              <BarChart
                data={regionData}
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
        </div>

        <Card title="高机会政策 TOP 5" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {topOpportunityPolicies.map((policy, idx) => (
              <div 
                key={policy.id}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  padding: '8px',
                  backgroundColor: idx === 0 ? `${colors.primary}08` : 'transparent',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
                onClick={() => navigate(`/market/policy/${policy.id}`)}
              >
                <span style={{ 
                  fontSize: '14px', 
                  fontWeight: 600, 
                  color: idx === 0 ? colors.primary : colors.textLight,
                  width: '24px'
                }}>
                  {idx + 1}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', color: colors.text, fontWeight: 500 }}>
                    {policy.title}
                  </div>
                  <div style={{ fontSize: '12px', color: colors.textLight }}>
                    {policy.region || '全国'} • {policy.type}
                  </div>
                </div>
                <span style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: colors.secondary
                }}>
                  +{policy.impact?.opportunity || 0}
                </span>
              </div>
            ))}
            {topOpportunityPolicies.length === 0 && (
              <div style={{ textAlign: 'center', padding: '16px', color: colors.textLight }}>
                暂无政策数据
              </div>
            )}
          </div>
        </Card>

        <Card title="政策环境总结" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{
              padding: '12px',
              backgroundColor: totalOpportunity > totalRisk ? `${colors.secondary}08` : `${colors.danger}08`,
              borderRadius: '8px',
              borderLeft: `4px solid ${totalOpportunity > totalRisk ? colors.secondary : colors.danger}`
            }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: colors.text, marginBottom: '4px' }}>
                总体评估
              </div>
              <div style={{ fontSize: '14px', color: colors.textLight }}>
                {totalOpportunity > totalRisk * 2 
                  ? '政策环境非常有利，存在大量商业机会' 
                  : totalOpportunity > totalRisk 
                    ? '政策环境相对有利，机会大于风险' 
                    : '政策环境存在挑战，需要谨慎评估'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ flex: 1, padding: '12px', backgroundColor: colors.background, borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: colors.textLight }}>机会得分</div>
                <div style={{ fontSize: '20px', fontWeight: 600, color: colors.secondary }}>
                  +{totalOpportunity}
                </div>
              </div>
              <div style={{ flex: 1, padding: '12px', backgroundColor: colors.background, borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: colors.textLight }}>风险得分</div>
                <div style={{ fontSize: '20px', fontWeight: 600, color: colors.danger }}>
                  +{totalRisk}
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </PageContainer>
  );
};

export default MarketAnalysis;