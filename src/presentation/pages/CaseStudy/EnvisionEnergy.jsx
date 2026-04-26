import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { envisionEnergyData } from '../../../sampleData/envisionEnergyData';
import { colors } from '../../../core/constants/theme';

const EnvisionEnergy = () => {
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState(null);

  useEffect(() => {
    setCaseData(envisionEnergyData);
  }, []);

  if (!caseData) {
    return (
      <PageContainer title="远景能源案例">
        <div style={{ textAlign: 'center', padding: '32px', color: colors.textLight }}>
          加载中...
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="远景能源案例"
      subtitle="智能物联网平台解决方案"
      showBack
      onBack={() => navigate('/case-study')}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Card padding="md">
          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: colors.primary, margin: 0 }}>
              {caseData.company}
            </h2>
            <p style={{ fontSize: '14px', color: colors.textLight, margin: '8px 0 0' }}>
              {caseData.industry} • 成立于{caseData.founded}
            </p>
          </div>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            backgroundColor: `${colors.secondary}15`,
            borderRadius: '8px'
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: colors.secondary
            }} />
            <span style={{ fontSize: '14px', color: colors.secondary, fontWeight: 500 }}>
              {caseData.successLevel === 'high' ? '高度成功' : caseData.successLevel === 'medium' ? '中等成功' : '一般成功'}
            </span>
          </div>
        </Card>

        <Card title="公司概况" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '14px', color: colors.textLight }}>总部</span>
              <span style={{ fontSize: '14px', color: colors.text }}>{caseData.headquarters}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '14px', color: colors.textLight }}>员工规模</span>
              <span style={{ fontSize: '14px', color: colors.text }}>{caseData.employees}+</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '14px', color: colors.textLight }}>年营收</span>
              <span style={{ fontSize: '14px', color: colors.text }}>{caseData.revenue}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
              <span style={{ fontSize: '14px', color: colors.textLight }}>核心业务</span>
              <span style={{ fontSize: '14px', color: colors.text }}>{caseData.mainBusiness}</span>
            </div>
          </div>
        </Card>

        <Card title="业务布局" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {caseData.businessAreas.map((area, idx) => (
              <div key={idx} style={{
                padding: '12px',
                backgroundColor: colors.background,
                borderRadius: '8px'
              }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: colors.text, marginBottom: '6px' }}>
                  {area.title}
                </div>
                <div style={{ fontSize: '13px', color: colors.textLight, lineHeight: 1.5 }}>
                  {area.description}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="核心产品" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {caseData.coreProducts.map((product, idx) => (
              <div key={idx} style={{
                padding: '12px',
                borderLeft: `4px solid ${colors.primary}`,
                backgroundColor: `${colors.primary}08`
              }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: colors.text, marginBottom: '4px' }}>
                  {product.name}
                </div>
                <div style={{ fontSize: '13px', color: colors.textLight, lineHeight: 1.5 }}>
                  {product.description}
                </div>
                <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {product.features.map((feature, fIdx) => (
                    <span key={fIdx} style={{
                      fontSize: '11px',
                      padding: '2px 6px',
                      backgroundColor: colors.white,
                      borderRadius: '4px',
                      color: colors.text
                    }}>
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="政策环境分析" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {caseData.policyEnvironment.map((policy, idx) => (
              <div key={idx} style={{
                padding: '12px',
                backgroundColor: `${colors.secondary}08`,
                borderRadius: '8px'
              }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: colors.text, marginBottom: '4px' }}>
                  {policy.title}
                </div>
                <div style={{ fontSize: '13px', color: colors.textLight, lineHeight: 1.5 }}>
                  {policy.description}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="市场竞争态势" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{
              padding: '12px',
              backgroundColor: `${colors.primary}08`,
              borderRadius: '8px'
            }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: colors.primary, marginBottom: '8px' }}>
                主要竞争对手
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {caseData.competitors.map((comp, idx) => (
                  <span key={idx} style={{
                    fontSize: '12px',
                    padding: '4px 8px',
                    backgroundColor: colors.white,
                    borderRadius: '4px',
                    color: colors.text
                  }}>
                    {comp}
                  </span>
                ))}
              </div>
            </div>
            <div style={{
              padding: '12px',
              backgroundColor: `${colors.secondary}08`,
              borderRadius: '8px'
            }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: colors.secondary, marginBottom: '8px' }}>
                竞争优势
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {caseData.competitiveAdvantages.map((adv, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: '2px' }}>
                      <circle cx="8" cy="8" r="8" fill={colors.secondary}/>
                      <path d="M5 8l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span style={{ fontSize: '13px', color: colors.text }}>{adv}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card title="目标客户画像" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {caseData.targetCustomers.map((customer, idx) => (
              <div key={idx} style={{
                padding: '12px',
                backgroundColor: colors.background,
                borderRadius: '8px'
              }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: colors.text, marginBottom: '8px' }}>
                  {customer.type}
                </div>
                <div style={{ fontSize: '13px', color: colors.textLight, lineHeight: 1.6 }}>
                  {customer.description}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="合作机会分析" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{
              padding: '12px',
              backgroundColor: `${colors.secondary}08`,
              borderRadius: '8px',
              borderLeft: `4px solid ${colors.secondary}`
            }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: colors.secondary, marginBottom: '8px' }}>
                市场机会
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {caseData.opportunities.map((opp, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: '2px' }}>
                      <circle cx="8" cy="8" r="8" fill={colors.secondary}/>
                      <path d="M8 4v5M8 11v1" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    <span style={{ fontSize: '13px', color: colors.text }}>{opp}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{
              padding: '12px',
              backgroundColor: `${colors.danger}08`,
              borderRadius: '8px',
              borderLeft: `4px solid ${colors.danger}`
            }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: colors.danger, marginBottom: '8px' }}>
                潜在风险
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {caseData.risks.map((risk, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: '2px' }}>
                      <circle cx="8" cy="8" r="8" fill={colors.danger}/>
                      <path d="M8 4v5M8 11v1" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    <span style={{ fontSize: '13px', color: colors.text }}>{risk}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card title="案例启示" padding="md">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {caseData.lessons.map((lesson, idx) => (
              <div key={idx} style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '10px',
                backgroundColor: colors.background,
                borderRadius: '8px'
              }}>
                <span style={{
                  width: '24px',
                  height: '24px',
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
                  {lesson}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PageContainer>
  );
};

export default EnvisionEnergy;