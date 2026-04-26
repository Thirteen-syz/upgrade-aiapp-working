export const PolicyModel = {
  id: '',
  title: '',
  type: '',
  region: '',
  level: '',
  description: '',
  content: '',
  keyPoints: [],
  impact: {},
  effectiveDate: null,
  expirationDate: null,
  relatedPolicies: [],
  officialUrl: '',
  attachments: [],
  status: 'active',
  analysis: '',
  opportunities: [],
  risks: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

export const createPolicy = (data) => ({
  ...PolicyModel,
  ...data,
  id: data.id || '',
  createdAt: data.createdAt || Date.now(),
  updatedAt: data.updatedAt || Date.now(),
});

export const validatePolicy = (policy) => {
  const errors = [];
  if (!policy.title) errors.push('政策标题不能为空');
  if (!policy.type) errors.push('政策类型不能为空');
  return errors;
};

export const analyzePolicyImpact = (policy) => {
  const impact = {
    industry: policy.impact?.industry || 'neutral',
    market: policy.impact?.market || 'neutral',
    opportunity: 0,
    risk: 0,
  };

  if (policy.type === 'subsidy') {
    impact.opportunity += 30;
  } else if (policy.type === 'tax') {
    impact.opportunity += 20;
  } else if (policy.type === 'regulation') {
    impact.risk += 15;
  }

  if (policy.level === 'national') {
    impact.opportunity += 20;
    impact.risk += 10;
  } else if (policy.level === 'provincial') {
    impact.opportunity += 10;
    impact.risk += 5;
  }

  return {
    ...impact,
    opportunity: Math.min(100, impact.opportunity),
    risk: Math.min(100, impact.risk),
  };
};

export const getPolicyStatus = (policy) => {
  const now = Date.now();
  if (policy.expirationDate && now > policy.expirationDate) {
    return 'expired';
  }
  if (policy.effectiveDate && now < policy.effectiveDate) {
    return 'pending';
  }
  return policy.status || 'active';
};