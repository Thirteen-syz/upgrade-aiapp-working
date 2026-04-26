import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { ScoreBadge } from '../../components/common/ScoreBadge';
import { colors } from '../../../core/constants/theme';
import customerRepository from '../../../data/repositories/customerRepository';

const CustomerList = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLevel, setFilterLevel] = useState('all');

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const data = await customerRepository.getAll();
      setCustomers(data);
    } catch (error) {
      console.error('Failed to load customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.industry?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLevel = filterLevel === 'all' || c.valueLevel === filterLevel;
    return matchesSearch && matchesLevel;
  });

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
      case 'high': return '高价值';
      case 'medium': return '中价值';
      case 'low': return '低价值';
      default: return level;
    }
  };

  const handleCustomerClick = (customerId) => {
    navigate(`/customer/${customerId}`);
  };

  return (
    <PageContainer
      title="客户列表"
      subtitle={`共 ${customers.length} 个客户`}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Input
          placeholder="搜索客户名称或行业..."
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
          {['all', 'high', 'medium', 'low'].map((level) => (
            <button
              key={level}
              onClick={() => setFilterLevel(level)}
              style={{
                padding: '8px 16px',
                fontSize: '14px',
                borderRadius: '20px',
                border: 'none',
                backgroundColor: filterLevel === level ? colors.primary : colors.border,
                color: filterLevel === level ? colors.white : colors.text,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {level === 'all' ? '全部' : level === 'high' ? '高价值' : level === 'medium' ? '中价值' : '低价值'}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredCustomers.map((customer) => (
            <Card
              key={customer.id}
              padding="md"
              onClick={() => handleCustomerClick(customer.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: 0 }}>
                      {customer.name}
                    </h3>
                    <span style={{
                      fontSize: '12px',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      backgroundColor: `${getLevelColor(customer.valueLevel)}15`,
                      color: getLevelColor(customer.valueLevel)
                    }}>
                      {getLevelText(customer.valueLevel)}
                    </span>
                  </div>
                  <p style={{ fontSize: '14px', color: colors.textLight, margin: 0 }}>
                    {customer.industry} • {customer.size === 'large' ? '大型企业' : customer.size === 'medium' ? '中型企业' : '小型企业'}
                  </p>
                  {customer.contactPerson && (
                    <p style={{ fontSize: '13px', color: colors.textLight, margin: '4px 0 0' }}>
                      联系人: {customer.contactPerson}
                    </p>
                  )}
                </div>
                <ScoreBadge score={customer.potentialValue || 0} />
              </div>
            </Card>
          ))}

          {filteredCustomers.length === 0 && !loading && (
            <div style={{ 
              textAlign: 'center', 
              padding: '32px 16px',
              color: colors.textLight
            }}>
              {searchQuery || filterLevel !== 'all' ? '未找到匹配的客户' : '暂无客户数据'}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
};

export default CustomerList;