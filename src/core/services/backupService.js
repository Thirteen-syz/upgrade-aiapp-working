import { getDB, STORES } from './database';
import { encryptData, decryptData } from '../utils/encryption';
import { generateShortId } from '../utils/uuid';

export const backupService = {
  async createBackup() {
    const db = await getDB();
    const backup = {
      id: generateShortId('backup'),
      timestamp: Date.now(),
      version: '1.0.0',
      data: {},
    };

    const storeNames = [
      STORES.PRODUCTS,
      STORES.COMPETITORS,
      STORES.CUSTOMERS,
      STORES.POLICIES,
      STORES.CASE_STUDIES,
      STORES.SETTINGS,
    ];

    for (const storeName of storeNames) {
      backup.data[storeName] = await db.getAll(storeName);
    }

    backup.encryptedData = encryptData(backup.data);
    delete backup.data;

    return backup;
  },

  async restoreBackup(backup) {
    const db = await getDB();
    
    if (!backup || !backup.encryptedData) {
      throw new Error('无效的备份数据');
    }

    const decryptedData = decryptData(backup.encryptedData);
    if (!decryptedData) {
      throw new Error('备份数据解密失败');
    }

    const storeNames = [
      STORES.PRODUCTS,
      STORES.COMPETITORS,
      STORES.CUSTOMERS,
      STORES.POLICIES,
      STORES.CASE_STUDIES,
      STORES.SETTINGS,
    ];

    for (const storeName of storeNames) {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      await store.clear();
      
      if (decryptedData[storeName]) {
        for (const item of decryptedData[storeName]) {
          await store.add(item);
        }
      }
      await tx.done;
    }

    return { success: true, timestamp: Date.now() };
  },

  async exportToJSON() {
    const backup = await this.createBackup();
    return JSON.stringify(backup, null, 2);
  },

  async importFromJSON(jsonString) {
    try {
      const backup = JSON.parse(jsonString);
      return await this.restoreBackup(backup);
    } catch (error) {
      throw new Error(`导入失败: ${error.message}`);
    }
  },

  async getBackupList() {
    const db = await getDB();
    const settings = await db.getAll(STORES.SETTINGS);
    return settings.filter(s => s.key.startsWith('backup_'));
  },

  async saveBackupMetadata(backup) {
    const db = await getDB();
    await db.put(STORES.SETTINGS, {
      key: `backup_${backup.id}`,
      ...backup,
    });
    return backup;
  },

  async deleteBackup(backupId) {
    const db = await getDB();
    await db.delete(STORES.SETTINGS, `backup_${backupId}`);
  },

  generateBackupFilename() {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0];
    const timeStr = date.toTimeString().split(' ')[0].replace(/:/g, '-');
    return `presales-backup-${dateStr}-${timeStr}.json`;
  },

  downloadBackup(backup) {
    const jsonStr = JSON.stringify(backup, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = this.generateBackupFilename();
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
};

export default backupService;