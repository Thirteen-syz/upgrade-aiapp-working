import { getDB, STORES } from '../../core/services/database';
import { createProduct, validateProduct, calculateProductScore } from '../models/productModel';
import { generateUUID } from '../../core/utils/uuid';

export const productRepository = {
  async create(data) {
    const db = await getDB();
    const product = createProduct({
      ...data,
      id: data.id || generateUUID(),
    });
    
    const errors = validateProduct(product);
    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }
    
    product.competitiveScore = calculateProductScore(product);
    await db.put(STORES.PRODUCTS, product);
    return product;
  },

  async getById(id) {
    const db = await getDB();
    return await db.get(STORES.PRODUCTS, id);
  },

  async getAll() {
    const db = await getDB();
    return await db.getAll(STORES.PRODUCTS);
  },

  async update(id, data) {
    const db = await getDB();
    const existing = await db.get(STORES.PRODUCTS, id);
    if (!existing) {
      throw new Error('产品不存在');
    }
    
    const updated = createProduct({
      ...existing,
      ...data,
      id,
      updatedAt: Date.now(),
    });
    
    updated.competitiveScore = calculateProductScore(updated);
    await db.put(STORES.PRODUCTS, updated);
    return updated;
  },

  async delete(id) {
    const db = await getDB();
    await db.delete(STORES.PRODUCTS, id);
  },

  async getByCategory(category) {
    const db = await getDB();
    return await db.getAllFromIndex(STORES.PRODUCTS, 'category', category);
  },

  async search(query) {
    const all = await this.getAll();
    const lowerQuery = query.toLowerCase();
    return all.filter(p => 
      p.name.toLowerCase().includes(lowerQuery) ||
      p.description?.toLowerCase().includes(lowerQuery) ||
      p.category?.toLowerCase().includes(lowerQuery)
    );
  },

  async getSortedByScore() {
    const all = await this.getAll();
    return all.sort((a, b) => (b.competitiveScore || 0) - (a.competitiveScore || 0));
  },

  async getCategories() {
    const all = await this.getAll();
    return [...new Set(all.map(p => p.category).filter(Boolean))];
  },
};

export default productRepository;