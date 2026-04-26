import { getDB, STORES } from '../../core/services/database';
import { createPolicy, validatePolicy, analyzePolicyImpact, getPolicyStatus } from '../models/policyModel';
import { generateUUID } from '../../core/utils/uuid';

export const policyRepository = {
  async create(data) {
    const db = await getDB();
    const policy = createPolicy({
      ...data,
      id: data.id || generateUUID(),
    });
    
    const errors = validatePolicy(policy);
    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }
    
    policy.impact = analyzePolicyImpact(policy);
    policy.status = getPolicyStatus(policy);
    
    await db.put(STORES.POLICIES, policy);
    return policy;
  },

  async getById(id) {
    const db = await getDB();
    return await db.get(STORES.POLICIES, id);
  },

  async getAll() {
    const db = await getDB();
    return await db.getAll(STORES.POLICIES);
  },

  async update(id, data) {
    const db = await getDB();
    const existing = await db.get(STORES.POLICIES, id);
    if (!existing) {
      throw new Error('政策不存在');
    }
    
    const updated = createPolicy({
      ...existing,
      ...data,
      id,
      updatedAt: Date.now(),
    });
    
    updated.impact = analyzePolicyImpact(updated);
    updated.status = getPolicyStatus(updated);
    
    await db.put(STORES.POLICIES, updated);
    return updated;
  },

  async delete(id) {
    const db = await getDB();
    await db.delete(STORES.POLICIES, id);
  },

  async getByRegion(region) {
    const db = await getDB();
    return await db.getAllFromIndex(STORES.POLICIES, 'region', region);
  },

  async getByType(type) {
    const db = await getDB();
    return await db.getAllFromIndex(STORES.POLICIES, 'type', type);
  },

  async search(query) {
    const all = await this.getAll();
    const lowerQuery = query.toLowerCase();
    return all.filter(p => 
      p.title.toLowerCase().includes(lowerQuery) ||
      p.description?.toLowerCase().includes(lowerQuery) ||
      p.content?.toLowerCase().includes(lowerQuery)
    );
  },

  async getActive() {
    const all = await this.getAll();
    return all.filter(p => getPolicyStatus(p) === 'active');
  },

  async getSortedByImpact() {
    const all = await this.getAll();
    return all.sort((a, b) => 
      ((b.impact?.opportunity || 0) - (b.impact?.risk || 0)) -
      ((a.impact?.opportunity || 0) - (a.impact?.risk || 0))
    );
  },

  async getTypes() {
    const all = await this.getAll();
    return [...new Set(all.map(p => p.type).filter(Boolean))];
  },

  async getRegions() {
    const all = await this.getAll();
    return [...new Set(all.map(p => p.region).filter(Boolean))];
  },

  async getStats() {
    const all = await this.getAll();
    return {
      total: all.length,
      active: all.filter(p => getPolicyStatus(p) === 'active').length,
      expired: all.filter(p => getPolicyStatus(p) === 'expired').length,
      pending: all.filter(p => getPolicyStatus(p) === 'pending').length,
      byType: all.reduce((acc, p) => {
        acc[p.type] = (acc[p.type] || 0) + 1;
        return acc;
      }, {}),
    };
  },
};

export default policyRepository;