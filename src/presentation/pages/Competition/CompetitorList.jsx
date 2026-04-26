import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { ScoreBadge } from '../../components/common/ScoreBadge';
import { colors } from '../../../core/constants/theme';
import competitorRepository from '../../../data/repositories/competitorRepository';

const CompetitorList = () => {
  const navigate = useNavigate();
  const [competitors, setCompetitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadCompetitors();
  }, []);

  const loadCompetitors = async () => {
    try {
      const data = await competitorRepository.getAll();
      setCompetitors(data);
    } catch (error) {
      console.error('Failed to load competitors:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCompetitors = competitors.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.type?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getThreatLevelColor = (threatScore) => {
    if (threatScore >= 70) return colors.danger;
    if (threatScore >= 40) return colors.accent;
    return colors.secondary;
  };

  const handleCompetitorClick = (competitorId) => {
    navigate(`/competition/competitor/${competitorId}`);
  };

  return (
    <PageContainer
      title="竞争对手"
      subtitle={`共 ${competitors.length} 个竞争对手`}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Input
          placeholder="搜索竞争对手名称或类型..."
          value={searchQuery}
          onChange={setSearchQuery}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="8" cy="8" r="6"/>
              <path d="M18 18l-4-4"/>
            </svg>
          }
        />

        <Card
          padding="md"
          onClick={() => navigate('/competition/comparison')}
        >
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            color: colors.primary
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
              </svg>
              <span style={{ fontWeight: 600 }}>竞品对比分析</span>
            </div>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredCompetitors.map((competitor) => {
            const threatScore = competitor.marketShare * 0.5 +
              (competitor.strengths?.length || 0) * 5 -
              (competitor.weaknesses?.length || 0) * 3;
            const finalScore = Math.min(100, Math.max(0, threatScore + 50));

            return (
              <Card
                key={competitor.id}
                padding="md"
                onClick={() => handleCompetitorClick(competitor.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text, margin: 0 }}>
                        {competitor.name}
                      </h3>
                      <span style={{
                        fontSize: '12px',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        backgroundColor: `${getThreatLevelColor(finalScore)}15`,
                        color: getThreatLevelColor(finalScore)
                      }}>
                        {finalScore >= 70 ? '高威胁' : finalScore >= 40 ? '中威胁' : '低威胁'}
                      </span>
                    </div>
                    <p style={{ fontSize: '14px', color: colors.textLight, margin: 0 }}>
                      {competitor.description || '暂无描述'}
                    </p>
                    <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <span style={{ fontSize: '12px', color: colors.textLight }}>
                        市场份额: {competitor.marketShare}%
                      </span>
                      <span style={{ fontSize: '12px', color: colors.textLight }}>
                        类型: {competitor.type}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}

          {filteredCompetitors.length === 0 && !loading && (
            <div style={{ 
              textAlign: 'center', 
              padding: '32px 16px',
              color: colors.textLight
            }}>
              {searchQuery ? '未找到匹配的竞争对手' : '暂无竞争对手数据'}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
};

export default CompetitorList;