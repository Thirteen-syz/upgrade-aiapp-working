export const CaseStudyModel = {
  id: '',
  title: '',
  company: '',
  industry: '',
  description: '',
  background: {},
  challenge: [],
  solution: [],
  results: {},
  metrics: [],
  testimonials: [],
  images: [],
  tags: [],
  successLevel: 'medium',
  relatedProducts: [],
  relatedCompetitors: [],
  lessons: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

export const createCaseStudy = (data) => ({
  ...CaseStudyModel,
  ...data,
  id: data.id || '',
  createdAt: data.createdAt || Date.now(),
  updatedAt: data.updatedAt || Date.now(),
});

export const validateCaseStudy = (caseStudy) => {
  const errors = [];
  if (!caseStudy.title) errors.push('案例标题不能为空');
  if (!caseStudy.company) errors.push('公司名称不能为空');
  return errors;
};

export const calculateSuccessScore = (caseStudy) => {
  let score = 50;
  
  if (caseStudy.results?.revenueGrowth) {
    score += Math.min(20, caseStudy.results.revenueGrowth / 10);
  }
  if (caseStudy.results?.costSavings) {
    score += Math.min(15, caseStudy.results.costSavings / 10);
  }
  if (caseStudy.metrics?.length > 0) {
    score += Math.min(15, caseStudy.metrics.length * 3);
  }
  
  if (caseStudy.successLevel === 'high') {
    score += 10;
  } else if (caseStudy.successLevel === 'low') {
    score -= 10;
  }

  return Math.min(100, Math.max(0, score));
};

export const extractKeyLessons = (caseStudy) => {
  const lessons = [...(caseStudy.lessons || [])];
  
  if (caseStudy.challenge?.length > 0) {
    lessons.push(`主要挑战: ${caseStudy.challenge[0]}`);
  }
  if (caseStudy.solution?.length > 0) {
    lessons.push(`解决方案: ${caseStudy.solution[0]}`);
  }
  if (caseStudy.results?.description) {
    lessons.push(`成果: ${caseStudy.results.description}`);
  }
  
  return lessons;
};