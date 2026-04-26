import { openDB } from 'idb';

const DB_NAME = 'presales-analyzer-db';
const DB_VERSION = 1;

const STORES = {
  PRODUCTS: 'products',
  COMPETITORS: 'competitors',
  CUSTOMERS: 'customers',
  POLICIES: 'policies',
  CASE_STUDIES: 'case_studies',
  SYNC_QUEUE: 'sync_queue',
  SETTINGS: 'settings',
};

let dbInstance = null;

export const initDatabase = async () => {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORES.PRODUCTS)) {
        const productStore = db.createObjectStore(STORES.PRODUCTS, { keyPath: 'id' });
        productStore.createIndex('name', 'name');
        productStore.createIndex('category', 'category');
        productStore.createIndex('createdAt', 'createdAt');
      }

      if (!db.objectStoreNames.contains(STORES.COMPETITORS)) {
        const competitorStore = db.createObjectStore(STORES.COMPETITORS, { keyPath: 'id' });
        competitorStore.createIndex('name', 'name');
        competitorStore.createIndex('type', 'type');
        competitorStore.createIndex('createdAt', 'createdAt');
      }

      if (!db.objectStoreNames.contains(STORES.CUSTOMERS)) {
        const customerStore = db.createObjectStore(STORES.CUSTOMERS, { keyPath: 'id' });
        customerStore.createIndex('name', 'name');
        customerStore.createIndex('industry', 'industry');
        customerStore.createIndex('valueLevel', 'valueLevel');
        customerStore.createIndex('createdAt', 'createdAt');
      }

      if (!db.objectStoreNames.contains(STORES.POLICIES)) {
        const policyStore = db.createObjectStore(STORES.POLICIES, { keyPath: 'id' });
        policyStore.createIndex('title', 'title');
        policyStore.createIndex('region', 'region');
        policyStore.createIndex('type', 'type');
        policyStore.createIndex('createdAt', 'createdAt');
      }

      if (!db.objectStoreNames.contains(STORES.CASE_STUDIES)) {
        const caseStore = db.createObjectStore(STORES.CASE_STUDIES, { keyPath: 'id' });
        caseStore.createIndex('title', 'title');
        caseStore.createIndex('company', 'company');
        caseStore.createIndex('industry', 'industry');
        caseStore.createIndex('createdAt', 'createdAt');
      }

      if (!db.objectStoreNames.contains(STORES.SYNC_QUEUE)) {
        const syncStore = db.createObjectStore(STORES.SYNC_QUEUE, { keyPath: 'id', autoIncrement: true });
        syncStore.createIndex('entityType', 'entityType');
        syncStore.createIndex('entityId', 'entityId');
        syncStore.createIndex('action', 'action');
        syncStore.createIndex('timestamp', 'timestamp');
      }

      if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
        db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
      }
    },
  });

  return dbInstance;
};

export const getDB = async () => {
  if (!dbInstance) {
    return await initDatabase();
  }
  return dbInstance;
};

export const getAllStores = () => STORES;

export const closeDatabase = async () => {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
};

export { STORES };