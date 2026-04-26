import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { ScoreBadge } from '../../components/common/ScoreBadge';
import { BarChart } from '../../components/charts/BarChart';
import { RadarChartComponent } from '../../components/charts/RadarChart';
import { colors } from '../../../core/constants/theme';
import productRepository from '../../../data/repositories/productRepository';
import competitorRepository from '../../../data/repositories/competitorRepository';

const ProductList = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await productRepository.getAll();
      setProducts(data);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleProductClick = (productId) => {
    navigate(`/competition/product/${productId}`);
  };

  return (
    <PageContainer
      title="产品列表"
      subtitle={`共 ${products.length} 个产品`}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Input
          placeholder="搜索产品名称或分类..."
          value={searchQuery}
          onChange={setSearchQuery}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="8" cy="8" r="6"/>
              <path d="M18 18l-4-4"/>
            </svg>
          }
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredProducts.map((product) => (
            <Card
              key={product.id}
              padding="md"
              onClick={() => handleProductClick(product.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: 0 }}>
                      {product.name}
                    </h3>
                    <span style={{
                      fontSize: '12px',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      backgroundColor: `${colors.primary}15`,
                      color: colors.primary
                    }}>
                      {product.category}
                    </span>
                  </div>
                  <p style={{ fontSize: '14px', color: colors.textLight, margin: 0, lineHeight: 1.5 }}>
                    {product.description || '暂无描述'}
                  </p>
                  {product.advantages && product.advantages.length > 0 && (
                    <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {product.advantages.slice(0, 3).map((adv, idx) => (
                        <span key={idx} style={{
                          fontSize: '11px',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          backgroundColor: `${colors.secondary}15`,
                          color: colors.secondary
                        }}>
                          {adv}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <ScoreBadge score={product.competitiveScore || 0} />
              </div>
            </Card>
          ))}

          {filteredProducts.length === 0 && !loading && (
            <div style={{ 
              textAlign: 'center', 
              padding: '32px 16px',
              color: colors.textLight
            }}>
              {searchQuery ? '未找到匹配的产品' : '暂无产品数据'}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
};

export default ProductList;