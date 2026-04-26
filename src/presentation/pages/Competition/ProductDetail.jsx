import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { ScoreBadge } from '../../components/common/ScoreBadge';
import { BarChart } from '../../components/charts/BarChart';
import { RadarChartComponent } from '../../components/charts/RadarChart';
import { colors } from '../../../core/constants/theme';
import productRepository from '../../../data/repositories/productRepository';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      const data = await productRepository.getById(id);
      setProduct(data);
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <PageContainer title="产品详情">
        <div style={{ textAlign: 'center', padding: '32px', color: colors.textLight }}>
          加载中...
        </div>
      </PageContainer>
    );
  }

  if (!product) {
    return (
      <PageContainer title="产品详情">
        <div style={{ textAlign: 'center', padding: '32px', color: colors.textLight }}>
          产品不存在
        </div>
      </PageContainer>
    );
  }

  const radarData = [
    { subject: '功能', value: product.specifications?.功能评分 || 70 },
    { subject: '价格', value: product.specifications?.价格评分 || 65 },
    { subject: '易用性', value: product.specifications?.易用性评分 || 75 },
    { subject: '支持', value: product.specifications?.支持评分 || 80 },
    { subject: '质量', value: product.specifications?.质量评分 || 85 },
    { subject: '交付', value: product.specifications?.交付评分 || 70 },
  ];

  return (
    <PageContainer
      title={product.name}
      subtitle={product.category}
      showBack
      onBack={() => navigate('/competition')}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Card padding="md">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: 600, color: colors.text, margin: 0 }}>
                {product.name}
              </h2>
              <p style={{ fontSize: '14px', color: colors.textLight, margin: '4px 0 0' }}>
                {product.category}
              </p>
            </div>
            <ScoreBadge score={product.competitiveScore || 0} size="lg" />
          </div>
          <p style={{ fontSize: '14px', color: colors.text, lineHeight: 1.6 }}>
            {product.description || '暂无描述'}
          </p>
        </Card>

        <Card title="竞争力分析" padding="md">
          <RadarChartComponent
            data={radarData}
            height={250}
            color={colors.primary}
          />
        </Card>

        <Card title="优势" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {product.advantages && product.advantages.length > 0 ? (
              product.advantages.map((adv, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <circle cx="10" cy="10" r="10" fill={colors.secondary}/>
                    <path d="M6 10l3 3 5-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span style={{ fontSize: '14px', color: colors.text }}>{adv}</span>
                </div>
              ))
            ) : (
              <span style={{ color: colors.textLight }}>暂无优势数据</span>
            )}
          </div>
        </Card>

        <Card title="劣势" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {product.disadvantages && product.disadvantages.length > 0 ? (
              product.disadvantages.map((dis, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <circle cx="10" cy="10" r="10" fill={colors.danger}/>
                    <path d="M7 7l6 6M13 7l-6 6" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  <span style={{ fontSize: '14px', color: colors.text }}>{dis}</span>
                </div>
              ))
            ) : (
              <span style={{ color: colors.textLight }}>暂无劣势数据</span>
            )}
          </div>
        </Card>

        {product.features && product.features.length > 0 && (
          <Card title="主要功能" padding="md">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {product.features.map((feature, idx) => (
                <div key={idx} style={{
                  padding: '8px 12px',
                  backgroundColor: colors.background,
                  borderRadius: '8px',
                  fontSize: '14px',
                  color: colors.text
                }}>
                  {feature}
                </div>
              ))}
            </div>
          </Card>
        )}

        {product.specifications && Object.keys(product.specifications).length > 0 && (
          <Card title="规格参数" padding="md">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {Object.entries(product.specifications).map(([key, value]) => (
                <div key={key} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid #E2E8F0'
                }}>
                  <span style={{ fontSize: '14px', color: colors.textLight }}>{key}</span>
                  <span style={{ fontSize: '14px', color: colors.text, fontWeight: 500 }}>{value}</span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </PageContainer>
  );
};

export default ProductDetail;