import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { BarChart } from '../../components/charts/BarChart';
import { PieChartComponent } from '../../components/charts/PieChart';
import { colors } from '../../../core/constants/theme';
import policyRepository from '../../../data/repositories/policyRepository';

const PolicyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPolicy();
  }, [id]);

  const loadPolicy = async () => {
    try {
      const data = await policyRepository.getById(id);
      setPolicy(data);
    } catch (error) {
      console.error('Failed to load policy:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <PageContainer title="政策详情">
        <div style={{ textAlign: 'center', padding: '32px', color: colors.textLight }}>
          加载中...
        </div>
      </PageContainer>
    );
  }

  if (!policy) {
    return (
      <PageContainer title="政策详情">
        <div style={{ textAlign: 'center', padding: '32px', color: colors.textLight }}>
          政策不存在
        </div>
      </PageContainer>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return colors.secondary;
      case 'pending': return colors.accent;
      case 'expired': return colors.textLight;
      default: return colors.textLight;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'subsidy': return colors.primary;
      case 'tax': return colors.secondary;
      case 'regulation': return colors.danger;
      case 'standard': return colors.accent;
      default: return colors.textLight;
    }
  };

  const impactData = [
    { name: '机会', value: policy.impact?.opportunity || 0, fill: colors.secondary },
    { name: '风险', value: policy.impact?.risk || 0, fill: colors.danger },
  ];

  return (
    <PageContainer
      title={policy.title}
      subtitle={policy.region || '全国'}
      showBack
      onBack={() => navigate('/market')}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Card padding="md">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span style={{
                fontSize: '14px',
                padding: '4px 12px',
                borderRadius: '12px',
                backgroundColor: `${getTypeColor(policy.type)}15`,
                color: getTypeColor(policy.type)
              }}>
                {policy.type === 'subsidy' ? '补贴政策' : policy.type === 'tax' ? '税收政策' : policy.type === 'regulation' ? '法规' : '标准'}
              </span>
              <span style={{
                fontSize: '14px',
                padding: '4px 12px',
                borderRadius: '12px',
                backgroundColor: `${getStatusColor(policy.status)}15`,
                color: getStatusColor(policy.status)
              }}>
                {policy.status === 'active' ? '现行' : policy.status === 'pending' ? '待生效' : '已过期'}
              </span>
            </div>
            <span style={{ fontSize: '12px', color: colors.textLight }}>
              {policy.level || '国家级'}
            </span>
          </div>
          <p style={{ fontSize: '14px', color: colors.text, lineHeight: 1.6 }}>
            {policy.description || '暂无描述'}
          </p>
        </Card>

        <Card title="影响分析" padding="md">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{
              padding: '16px',
              backgroundColor: `${colors.secondary}08`,
              borderRadius: '12px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px', fontWeight: 700, color: colors.secondary }}>
                +{policy.impact?.opportunity || 0}
              </div>
              <div style={{ fontSize: '14px', color: colors.textLight, marginTop: '4px' }}>
                商业机会得分
              </div>
            </div>
            <div style={{
              padding: '16px',
              backgroundColor: `${colors.danger}08`,
              borderRadius: '12px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '28px', fontWeight: 700, color: colors.danger }}>
                +{policy.impact?.risk || 0}
              </div>
              <div style={{ fontSize: '14px', color: colors.textLight, marginTop: '4px' }}>
                潜在风险得分
              </div>
            </div>
          </div>
        </Card>

        <Card title="政策要点" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {policy.keyPoints && policy.keyPoints.length > 0 ? (
              policy.keyPoints.map((point, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  padding: '8px',
                  backgroundColor: colors.background,
                  borderRadius: '8px'
                }}>
                  <span style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: colors.primary,
                    color: colors.white,
                    fontSize: '12px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {idx + 1}
                  </span>
                  <span style={{ fontSize: '14px', color: colors.text, lineHeight: 1.5 }}>
                    {point}
                  </span>
                </div>
              ))
            ) : (
              <span style={{ color: colors.textLight }}>暂无政策要点</span>
            )}
          </div>
        </Card>

        {policy.opportunities && policy.opportunities.length > 0 && (
          <Card title="商机" padding="md">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {policy.opportunities.map((opp, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px',
                  backgroundColor: `${colors.secondary}08`,
                  borderRadius: '8px'
                }}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="8" fill={colors.secondary}/>
                    <path d="M5 8l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span style={{ fontSize: '14px', color: colors.text }}>{opp}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {policy.risks && policy.risks.length > 0 && (
          <Card title="风险" padding="md">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {policy.risks.map((risk, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px',
                  backgroundColor: `${colors.danger}08`,
                  borderRadius: '8px'
                }}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="8" fill={colors.danger}/>
                    <path d="M8 4v5M8 11v1" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  <span style={{ fontSize: '14px', color: colors.text }}>{risk}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {policy.effectiveDate && (
          <Card title="生效日期" padding="md">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '14px', color: colors.textLight }}>生效时间</span>
              <span style={{ fontSize: '14px', color: colors.text }}>
                {new Date(policy.effectiveDate).toLocaleDateString('zh-CN')}
              </span>
            </div>
            {policy.expirationDate && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                <span style={{ fontSize: '14px', color: colors.textLight }}>到期时间</span>
                <span style={{ fontSize: '14px', color: colors.text }}>
                  {new Date(policy.expirationDate).toLocaleDateString('zh-CN')}
                </span>
              </div>
            )}
          </Card>
        )}
      </div>
    </PageContainer>
  );
};

export default PolicyDetail;