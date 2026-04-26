import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { ScoreBadge } from '../../components/common/ScoreBadge';
import { LineChart } from '../../components/charts/LineChart';
import { colors } from '../../../core/constants/theme';
import customerRepository from '../../../data/repositories/customerRepository';

const CustomerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCustomer();
  }, [id]);

  const loadCustomer = async () => {
    try {
      const data = await customerRepository.getById(id);
      setCustomer(data);
    } catch (error) {
      console.error('Failed to load customer:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <PageContainer title="客户详情">
        <div style={{ textAlign: 'center', padding: '32px', color: colors.textLight }}>
          加载中...
        </div>
      </PageContainer>
    );
  }

  if (!customer) {
    return (
      <PageContainer title="客户详情">
        <div style={{ textAlign: 'center', padding: '32px', color: colors.textLight }}>
          客户不存在
        </div>
      </PageContainer>
    );
  }

  const getLevelColor = (level) => {
    switch (level) {
      case 'high': return colors.secondary;
      case 'medium': return colors.accent;
      case 'low': return colors.textLight;
      default: return colors.textLight;
    }
  };

  const getLevelText = (level) => {
    switch (level) {
      case 'high': return '高价值客户';
      case 'medium': return '中价值客户';
      case 'low': return '低价值客户';
      default: return level;
    }
  };

  const timelineData = [
    { name: '初次接触', 价值: 20 },
    { name: '需求确认', 价值: 40 },
    { name: '方案提供', 价值: 60 },
    { name: '商务谈判', 价值: 80 },
    { name: '成交', 价值: 100 },
  ];

  return (
    <PageContainer
      title={customer.name}
      subtitle={customer.industry}
      showBack
      onBack={() => navigate('/customer')}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Card padding="md">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: 600, color: colors.text, margin: 0 }}>
                {customer.name}
              </h2>
              <p style={{ fontSize: '14px', color: colors.textLight, margin: '4px 0 0' }}>
                {customer.industry} • {customer.size === 'large' ? '大型企业' : customer.size === 'medium' ? '中型企业' : '小型企业'}
              </p>
            </div>
            <ScoreBadge score={customer.potentialValue || 0} size="lg" />
          </div>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            backgroundColor: `${getLevelColor(customer.valueLevel)}15`,
            borderRadius: '8px',
            marginBottom: '16px'
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: getLevelColor(customer.valueLevel)
            }} />
            <span style={{ fontSize: '14px', color: getLevelColor(customer.valueLevel), fontWeight: 500 }}>
              {getLevelText(customer.valueLevel)}
            </span>
          </div>
          <p style={{ fontSize: '14px', color: colors.text, lineHeight: 1.6 }}>
            {customer.description || '暂无描述'}
          </p>
        </Card>

        {customer.contactPerson && (
          <Card title="联系方式" padding="md">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke={colors.textLight} strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="5" cy="7" r="4"/>
                </svg>
                <span style={{ fontSize: '14px', color: colors.text }}>{customer.contactPerson}</span>
              </div>
              {customer.contactPhone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke={colors.textLight} strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                  </svg>
                  <span style={{ fontSize: '14px', color: colors.text }}>{customer.contactPhone}</span>
                </div>
              )}
              {customer.contactEmail && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke={colors.textLight} strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  <span style={{ fontSize: '14px', color: colors.text }}>{customer.contactEmail}</span>
                </div>
              )}
            </div>
          </Card>
        )}

        {customer.currentNeeds && customer.currentNeeds.length > 0 && (
          <Card title="当前需求" padding="md">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {customer.currentNeeds.map((need, idx) => (
                <div key={idx} style={{
                  padding: '8px 12px',
                  backgroundColor: `${colors.primary}08`,
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: colors.text
                }}>
                  {need}
                </div>
              ))}
            </div>
          </Card>
        )}

        {customer.painPoints && customer.painPoints.length > 0 && (
          <Card title="痛点" padding="md">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {customer.painPoints.map((pain, idx) => (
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
                  <span style={{ fontSize: '14px', color: colors.text }}>{pain}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {customer.budget && (customer.budget.min || customer.budget.max) && (
          <Card title="预算范围" padding="md">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '14px', color: colors.textLight }}>预算</span>
              <span style={{ fontSize: '16px', fontWeight: 600, color: colors.text }}>
                ¥{(customer.budget.min || 0).toLocaleString()} - ¥{(customer.budget.max || 0).toLocaleString()}
              </span>
            </div>
          </Card>
        )}

        <Card title="客户价值评估" padding="md">
          <LineChart
            data={timelineData}
            xKey="name"
            yKeys={['价值']}
            height={200}
            showArea={true}
            colors={[colors.primary]}
          />
        </Card>

        {customer.notes && (
          <Card title="备注" padding="md">
            <p style={{ fontSize: '14px', color: colors.text, lineHeight: 1.6, margin: 0 }}>
              {customer.notes}
            </p>
          </Card>
        )}
      </div>
    </PageContainer>
  );
};

export default CustomerDetail;