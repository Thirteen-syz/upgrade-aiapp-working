import { getDB, STORES } from '../../core/services/database';
import { createCustomer, validateCustomer, calculateCustomerValue, getValueLevel } from '../models/customerModel';
import { generateUUID } from '../../core/utils/uuid';

export const customerRepository = {
  async create(data) {
    const db = await getDB();
    const customer = createCustomer({
      ...data,
      id: data.id || generateUUID(),
    });
    
    const errors = validateCustomer(customer);
    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }
    
    const valueScore = calculateCustomerValue(customer);
    customer.potentialValue = valueScore;
    customer.valueLevel = getValueLevel(valueScore);
    
    await db.put(STORES.CUSTOMERS, customer);
    return customer;
  },

  async getById(id) {
    const db = await getDB();
    return await db.get(STORES.CUSTOMERS, id);
  },

  async getAll() {
    const db = await getDB();
    return await db.getAll(STORES.CUSTOMERS);
  },

  async update(id, data) {
    const db = await getDB();
    const existing = await db.get(STORES.CUSTOMERS, id);
    if (!existing) {
      throw new Error('客户不存在');
    }
    
    const updated = createCustomer({
      ...existing,
      ...data,
      id,
      updatedAt: Date.now(),
    });
    
    const valueScore = calculateCustomerValue(updated);
    updated.potentialValue = valueScore;
    updated.valueLevel = getValueLevel(valueScore);
    
    await db.put(STORES.CUSTOMERS, updated);
    return updated;
  },

  async delete(id) {
    const db = await getDB();
    await db.delete(STORES.CUSTOMERS, id);
  },

  async getByIndustry(industry) {
    const db = await getDB();
    return await db.getAllFromIndex(STORES.CUSTOMERS, 'industry', industry);
  },

  async getByValueLevel(valueLevel) {
    const db = await getDB();
    return await db.getAllFromIndex(STORES.CUSTOMERS, 'valueLevel', valueLevel);
  },

  async search(query) {
    const all = await this.getAll();
    const lowerQuery = query.toLowerCase();
    return all.filter(c => 
      c.name.toLowerCase().includes(lowerQuery) ||
      c.industry?.toLowerCase().includes(lowerQuery) ||
      c.description?.toLowerCase().includes(lowerQuery)
    );
  },

  async getSortedByValue() {
    const all = await this.getAll();
    return all.sort((a, b) => (b.potentialValue || 0) - (a.potentialValue || 0));
  },

  async getIndustries() {
    const all = await this.getAll();
    return [...new Set(all.map(c => c.industry).filter(Boolean))];
  },

  async getRecentContacts(days = 30) {
    const all = await this.getAll();
    const cutoffDate = Date.now() - days * 24 * 60 * 60 * 1000;
    return all.filter(c => c.lastContactDate && c.lastContactDate >= cutoffDate);
  },

  async updateContactDate(id) {
    return this.update(id, { lastContactDate: Date.now() });
  },

  async getStats() {
    const all = await this.getAll();
    return {
      total: all.length,
      byValueLevel: {
        high: all.filter(c => c.valueLevel === 'high').length,
        medium: all.filter(c => c.valueLevel === 'medium').length,
        low: all.filter(c => c.valueLevel === 'low').length,
      },
      byStatus: {
        potential: all.filter(c => c.status === 'potential').length,
        active: all.filter(c => c.status === 'active').length,
        won: all.filter(c => c.status === 'won').length,
        lost: all.filter(c => c.status === 'lost').length,
      },
    };
  },
};

export default customerRepository;