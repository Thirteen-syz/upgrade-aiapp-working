import { getDB, STORES } from './database';
import { generateShortId } from '../utils/uuid';

export const syncService = {
  async addToSyncQueue(entityType, entityId, action, data) {
    const db = await getDB();
    const queueItem = {
      entityType,
      entityId,
      action,
      data,
      timestamp: Date.now(),
      status: 'pending',
    };
    return await db.add(STORES.SYNC_QUEUE, queueItem);
  },

  async getPendingSyncItems() {
    const db = await getDB();
    return await db.getAllFromIndex(STORES.SYNC_QUEUE, 'status', 'pending');
  },

  async getSyncQueue() {
    const db = await getDB();
    return await db.getAll(STORES.SYNC_QUEUE);
  },

  async updateSyncItem(id, updates) {
    const db = await getDB();
    const item = await db.get(STORES.SYNC_QUEUE, id);
    if (item) {
      const updated = { ...item, ...updates };
      await db.put(STORES.SYNC_QUEUE, updated);
      return updated;
    }
    return null;
  },

  async removeSyncItem(id) {
    const db = await getDB();
    await db.delete(STORES.SYNC_QUEUE, id);
  },

  async clearSyncQueue() {
    const db = await getDB();
    const tx = db.transaction(STORES.SYNC_QUEUE, 'readwrite');
    await tx.objectStore(STORES.SYNC_QUEUE).clear();
    await tx.done;
  },

  async processSync() {
    const pendingItems = await this.getPendingSyncItems();
    const results = [];

    for (const item of pendingItems) {
      try {
        await this.updateSyncItem(item.id, { status: 'processing' });
        
        await new Promise(resolve => setTimeout(resolve, 100));
        
        await this.updateSyncItem(item.id, { 
          status: 'completed',
          syncedAt: Date.now()
        });
        
        results.push({ id: item.id, success: true });
      } catch (error) {
        await this.updateSyncItem(item.id, { 
          status: 'failed',
          error: error.message
        });
        results.push({ id: item.id, success: false, error: error.message });
      }
    }

    return results;
  },

  async getSyncStats() {
    const queue = await this.getSyncQueue();
    return {
      total: queue.length,
      pending: queue.filter(i => i.status === 'pending').length,
      processing: queue.filter(i => i.status === 'processing').length,
      completed: queue.filter(i => i.status === 'completed').length,
      failed: queue.filter(i => i.status === 'failed').length,
    };
  },
};

export default syncService;