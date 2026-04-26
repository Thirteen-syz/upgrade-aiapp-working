import { getDB, STORES } from '../../core/services/database';
import { createCompetitor, validateCompetitor, analyzeCompetitorThreat } from '../models/competitorModel';
import { generateUUID } from '../../core/utils/uuid';

export const competitorRepository = {
  async create(data) {
    const db = await getDB();
    const competitor = createCompetitor({
      ...data,
      id: data.id || generateUUID(),
    });
    
    const errors = validateCompetitor(competitor);
    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }
    
    await db.put(STORES.COMPETITORS, competitor);
    return competitor;
  },

  async getById(id) {
    const db = await getDB();
    return await db.get(STORES.COMPETITORS, id);
  },

  async getAll() {
    const db = await getDB();
    return await db.getAll(STORES.COMPETITORS);
  },

  async update(id, data) {
    const db = await getDB();
    const existing = await db.get(STORES.COMPETITORS, id);
    if (!existing) {
      throw new Error('竞争对手不存在');
    }
    
    const updated = createCompetitor({
      ...existing,
      ...data,
      id,
      updatedAt: Date.now(),
    });
    
    await db.put(STORES.COMPETITORS, updated);
    return updated;
  },

  async delete(id) {
    const db = await getDB();
    await db.delete(STORES.COMPETITORS, id);
  },

  async getByType(type) {
    const db = await getDB();
    return await db.getAllFromIndex(STORES.COMPETITORS, 'type', type);
  },

  async search(query) {
    const all = await this.getAll();
    const lowerQuery = query.toLowerCase();
    return all.filter(c => 
      c.name.toLowerCase().includes(lowerQuery) ||
      c.description?.toLowerCase().includes(lowerQuery) ||
      c.marketPosition?.toLowerCase().includes(lowerQuery)
    );
  },

  async getWithThreatAnalysis() {
    const all = await this.getAll();
    return all.map(competitor => ({
      ...competitor,
      threatAnalysis: analyzeCompetitorThreat(competitor),
    }));
  },

  async getSortedByThreat() {
    const analyzed = await this.getWithThreatAnalysis();
    return analyzed.sort((a, b) => 
      (b.threatAnalysis?.threatScore || 0) - (a.threatAnalysis?.threatScore || 0)
    );
  },

  async getTypes() {
    const all = await this.getAll();
    return [...new Set(all.map(c => c.type).filter(Boolean))];
  },
};

export default competitorRepository;