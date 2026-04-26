export const CompetitorModel = {
  id: '',
  name: '',
  type: '',
  description: '',
  mainProducts: [],
  strengths: [],
  weaknesses: [],
  marketPosition: '',
  targetSegments: [],
  pricing: {},
  marketShare: 0,
  recentNews: [],
  financialHealth: {},
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

export const createCompetitor = (data) => ({
  ...CompetitorModel,
  ...data,
  id: data.id || '',
  createdAt: data.createdAt || Date.now(),
  updatedAt: data.updatedAt || Date.now(),
});

export const validateCompetitor = (competitor) => {
  const errors = [];
  if (!competitor.name) errors.push('竞争对手名称不能为空');
  if (!competitor.type) errors.push('竞争对手类型不能为空');
  return errors;
};

export const analyzeCompetitorThreat = (competitor) => {
  let threatLevel = 'low';
  if (competitor.marketShare > 30) {
    threatLevel = 'high';
  } else if (competitor.marketShare > 15) {
    threatLevel = 'medium';
  }
  
  const threatScore = competitor.marketShare * 0.5 +
    (competitor.strengths?.length || 0) * 5 -
    (competitor.weaknesses?.length || 0) * 3;

  return {
    threatLevel,
    threatScore: Math.min(100, Math.max(0, threatScore)),
  };
};