import { getDB, STORES } from '../../core/services/database';
import { createCaseStudy, validateCaseStudy, calculateSuccessScore, extractKeyLessons } from '../models/caseStudyModel';
import { generateUUID } from '../../core/utils/uuid';

export const caseStudyRepository = {
  async create(data) {
    const db = await getDB();
    const caseStudy = createCaseStudy({
      ...data,
      id: data.id || generateUUID(),
    });
    
    const errors = validateCaseStudy(caseStudy);
    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }
    
    caseStudy.successScore = calculateSuccessScore(caseStudy);
    caseStudy.keyLessons = extractKeyLessons(caseStudy);
    
    await db.put(STORES.CASE_STUDIES, caseStudy);
    return caseStudy;
  },

  async getById(id) {
    const db = await getDB();
    return await db.get(STORES.CASE_STUDIES, id);
  },

  async getAll() {
    const db = await getDB();
    return await db.getAll(STORES.CASE_STUDIES);
  },

  async update(id, data) {
    const db = await getDB();
    const existing = await db.get(STORES.CASE_STUDIES, id);
    if (!existing) {
      throw new Error('案例不存在');
    }
    
    const updated = createCaseStudy({
      ...existing,
      ...data,
      id,
      updatedAt: Date.now(),
    });
    
    updated.successScore = calculateSuccessScore(updated);
    updated.keyLessons = extractKeyLessons(updated);
    
    await db.put(STORES.CASE_STUDIES, updated);
    return updated;
  },

  async delete(id) {
    const db = await getDB();
    await db.delete(STORES.CASE_STUDIES, id);
  },

  async getByCompany(company) {
    const db = await getDB();
    return await db.getAllFromIndex(STORES.CASE_STUDIES, 'company', company);
  },

  async getByIndustry(industry) {
    const db = await getDB();
    return await db.getAllFromIndex(STORES.CASE_STUDIES, 'industry', industry);
  },

  async search(query) {
    const all = await this.getAll();
    const lowerQuery = query.toLowerCase();
    return all.filter(c => 
      c.title.toLowerCase().includes(lowerQuery) ||
      c.company?.toLowerCase().includes(lowerQuery) ||
      c.description?.toLowerCase().includes(lowerQuery)
    );
  },

  async getSortedBySuccess() {
    const all = await this.getAll();
    return all.sort((a, b) => (b.successScore || 0) - (a.successScore || 0));
  },

  async getBySuccessLevel(successLevel) {
    const all = await this.getAll();
    return all.filter(c => c.successLevel === successLevel);
  },

  async getIndustries() {
    const all = await this.getAll();
    return [...new Set(all.map(c => c.industry).filter(Boolean))];
  },

  async getCompanies() {
    const all = await this.getAll();
    return [...new Set(all.map(c => c.company).filter(Boolean))];
  },

  async getStats() {
    const all = await this.getAll();
    return {
      total: all.length,
      avgSuccessScore: all.length > 0 
        ? Math.round(all.reduce((sum, c) => sum + (c.successScore || 0), 0) / all.length)
        : 0,
      bySuccessLevel: {
        high: all.filter(c => c.successLevel === 'high').length,
        medium: all.filter(c => c.successLevel === 'medium').length,
        low: all.filter(c => c.successLevel === 'low').length,
      },
      byIndustry: all.reduce((acc, c) => {
        acc[c.industry] = (acc[c.industry] || 0) + 1;
        return acc;
      }, {}),
    };
  },

  async getRelatedProducts(productIds) {
    const all = await this.getAll();
    return all.filter(c => 
      c.relatedProducts?.some(p => productIds.includes(p))
    );
  },

  async getRelatedCompetitors(competitorIds) {
    const all = await this.getAll();
    return all.filter(c => 
      c.relatedCompetitors?.some(p => competitorIds.includes(p))
    );
  },
};

export default caseStudyRepository;