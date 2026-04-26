import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { ProgressBadge } from '../../components/common/ScoreBadge';
import { colors } from '../../../core/constants/theme';
import policyRepository from '../../../data/repositories/policyRepository';

const PolicyList = () => {
  const navigate = useNavigate();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    loadPolicies();
  }, []);

  const loadPolicies = async () => {
    try {
      const data = await policyRepository.getAll();
      setPolicies(data);
    } catch (error) {
      console.error('Failed to load policies:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPolicies = policies.filter(p => {
    const matchesSearch = 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || p.type === filterType;
    return matchesSearch && matchesType;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return colors.secondary;
      case 'pending': return colors.accent;
      case 'expired': return colors.textLight;
      default: return colors.textLight;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'active': return '现行';
      case 'pending': return '待生效';
      case 'expired': return '已过期';
      default: return status;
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

  const handlePolicyClick = (policyId) => {
    navigate(`/market/policy/${policyId}`);
  };

  return (
    <PageContainer
      title="政策列表"
      subtitle={`共 ${policies.length} 条政策`}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Input
          placeholder="搜索政策标题或描述..."
          value={searchQuery}
          onChange={setSearchQuery}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="8" cy="8" r="6"/>
              <path d="M18 18l-4-4"/>
            </svg>
          }
        />

        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
          {['all', 'subsidy', 'tax', 'regulation', 'standard'].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              style={{
                padding: '8px 16px',
                fontSize: '14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: filterType === type ? colors.primary : colors.border,
                color: filterType === type ? colors.white : colors.text,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {type === 'all' ? '全部' : type === 'subsidy' ? '补贴' : type === 'tax' ? '税收' : type === 'regulation' ? '法规' : '标准'}
            </button>
          ))}
        </div>

        <Card
          padding="md"
          onClick={() => navigate('/market/analysis')}
        >
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            color: colors.primary
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"/>
              </svg>
              <span style={{ fontWeight: 600 }}>市场政策分析</span>
            </div>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredPolicies.map((policy) => (
            <Card
              key={policy.id}
              padding="md"
              onClick={() => handlePolicyClick(policy.id)}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: 0 }}>
                      {policy.title}
                    </h3>
                    <span style={{
                      fontSize: '12px',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      backgroundColor: `${getTypeColor(policy.type)}15`,
                      color: getTypeColor(policy.type)
                    }}>
                      {policy.type === 'subsidy' ? '补贴' : policy.type === 'tax' ? '税收' : policy.type === 'regulation' ? '法规' : '标准'}
                    </span>
                  </div>
                  <span style={{
                    fontSize: '12px',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    backgroundColor: `${getStatusColor(policy.status)}15`,
                    color: getStatusColor(policy.status)
                  }}>
                    {getStatusText(policy.status)}
                  </span>
                </div>
                <p style={{ fontSize: '14px', color: colors.textLight, margin: 0, lineHeight: 1.5 }}>
                  {policy.description || '暂无描述'}
                </p>
                <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{ fontSize: '12px', color: colors.textLight }}>
                    {policy.region || '全国'}
                  </span>
                  {policy.impact?.opportunity > 0 && (
                    <span style={{ fontSize: '12px', color: colors.secondary }}>
                      机会: +{policy.impact.opportunity}
                    </span>
                  )}
                  {policy.impact?.risk > 0 && (
                    <span style={{ fontSize: '12px', color: colors.danger }}>
                      风险: +{policy.impact.risk}
                    </span>
                  )}
                </div>
              </div>
            </Card>
          ))}

          {filteredPolicies.length === 0 && !loading && (
            <div style={{ 
              textAlign: 'center', 
              padding: '32px 16px',
              color: colors.textLight
            }}>
              {searchQuery || filterType !== 'all' ? '未找到匹配的政策' : '暂无政策数据'}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
};

export default PolicyList;