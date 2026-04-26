import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { colors } from '../../../core/constants/theme';
import productRepository from '../../../data/repositories/productRepository';
import competitorRepository from '../../../data/repositories/competitorRepository';

const ComparisonAnalysis = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [competitors, setCompetitors] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsData, competitorsData] = await Promise.all([
        productRepository.getAll(),
        competitorRepository.getAll(),
      ]);
      setProducts(productsData);
      setCompetitors(competitorsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const allItems = [
    ...products.map(p => ({ ...p, type: 'product', label: p.name })),
    ...competitors.map(c => ({ ...c, type: 'competitor', label: c.name })),
  ];

  const toggleItem = (item) => {
    setSelectedItems(prev => {
      const exists = prev.find(i => i.id === item.id);
      if (exists) {
        return prev.filter(i => i.id !== item.id);
      }
      if (prev.length >= 4) {
        return prev;
      }
      return [...prev, item];
    });
  };

  const comparisonMetrics = [
    { key: '功能完整性', getValue: (item) => item.specifications?.功能评分 || 70 },
    { key: '价格竞争力', getValue: (item) => item.specifications?.价格评分 || 65 },
    { key: '易用性', getValue: (item) => item.specifications?.易用性评分 || 75 },
    { key: '技术支持', getValue: (item) => item.specifications?.支持评分 || 80 },
    { key: '市场覆盖', getValue: (item) => item.type === 'competitor' ? item.marketShare * 2 : (item.marketShare || 10) },
    { key: '品牌影响', getValue: (item) => item.type === 'competitor' ? 75 : 60 },
  ];

  return (
    <PageContainer
      title="竞品对比分析"
      subtitle="选择最多4个产品或竞品进行对比"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Card title="选择对比项" padding="md">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {allItems.map((item) => {
              const isSelected = selectedItems.some(i => i.id === item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => toggleItem(item)}
                  style={{
                    padding: '8px 16px',
                    fontSize: '14px',
                    borderRadius: '20px',
                    border: `2px solid ${isSelected ? colors.primary : colors.border}`,
                    backgroundColor: isSelected ? `${colors.primary}15` : colors.white,
                    color: isSelected ? colors.primary : colors.text,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {item.label}
                </button>
              );
            })}
            {allItems.length === 0 && (
              <span style={{ color: colors.textLight }}>暂无数据</span>
            )}
          </div>
        </Card>

        {selectedItems.length >= 2 && (
          <Card title="对比结果" padding="md">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '500px' }}>
                <thead>
                  <tr style={{ borderBottom: `2px solid ${colors.border}` }}>
                    <th style={{ 
                      padding: '12px 8px', 
                      textAlign: 'left', 
                      fontSize: '14px', 
                      fontWeight: 600, 
                      color: colors.text,
                      position: 'sticky',
                      left: 0,
                      backgroundColor: colors.white
                    }}>
                      指标
                    </th>
                    {selectedItems.map(item => (
                      <th key={item.id} style={{ 
                        padding: '12px 8px', 
                        textAlign: 'center', 
                        fontSize: '13px', 
                        fontWeight: 600, 
                        color: item.type === 'product' ? colors.primary : colors.secondary,
                        minWidth: '100px'
                      }}>
                        {item.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {comparisonMetrics.map((metric, idx) => {
                    const values = selectedItems.map(item => metric.getValue(item));
                    const maxValue = Math.max(...values);

                    return (
                      <tr key={metric.key} style={{ borderBottom: `1px solid ${colors.border}` }}>
                        <td style={{ 
                          padding: '12px 8px', 
                          fontSize: '14px', 
                          color: colors.text,
                          position: 'sticky',
                          left: 0,
                          backgroundColor: idx % 2 === 0 ? '#F8FAFC' : colors.white
                        }}>
                          {metric.key}
                        </td>
                        {selectedItems.map((item, itemIdx) => {
                          const value = metric.getValue(item);
                          const isHighest = value === maxValue;
                          
                          return (
                            <td key={item.id} style={{ 
                              padding: '12px 8px', 
                              textAlign: 'center', 
                              fontSize: '14px',
                              fontWeight: isHighest ? 600 : 400,
                              color: isHighest ? colors.secondary : colors.text,
                              backgroundColor: idx % 2 === 0 ? '#F8FAFC' : colors.white
                            }}>
                              {value}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {selectedItems.length >= 2 && (
          <Card title="总结" padding="md">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {selectedItems
                .filter(item => item.type === 'product')
                .map(product => {
                  const productAdvantages = comparisonMetrics
                    .filter((metric, idx) => {
                      const value = metric.getValue(product);
                      const competitorValues = selectedItems
                        .filter(i => i.type === 'competitor')
                        .map(c => metric.getValue(c));
                      return competitorValues.length > 0 && value > Math.max(...competitorValues);
                    })
                    .map(m => m.key);

                  return (
                    <div key={product.id} style={{
                      padding: '12px',
                      backgroundColor: `${colors.secondary}08`,
                      borderRadius: '8px',
                      borderLeft: `4px solid ${colors.secondary}`
                    }}>
                      <div style={{ fontWeight: 600, color: colors.text, marginBottom: '8px' }}>
                        {product.name} 的优势领域
                      </div>
                      {productAdvantages.length > 0 ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {productAdvantages.map((adv, idx) => (
                            <span key={idx} style={{
                              fontSize: '12px',
                              padding: '4px 8px',
                              backgroundColor: colors.white,
                              borderRadius: '4px',
                              color: colors.text
                            }}>
                              {adv}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span style={{ fontSize: '14px', color: colors.textLight }}>
                          暂无明显优势
                        </span>
                      )}
                    </div>
                  );
                })}
            </div>
          </Card>
        )}

        {selectedItems.length < 2 && (
          <Card padding="md">
            <div style={{ textAlign: 'center', padding: '32px', color: colors.textLight }}>
              请选择至少2个产品或竞品进行对比分析
            </div>
          </Card>
        )}
      </div>
    </PageContainer>
  );
};

export default ComparisonAnalysis;