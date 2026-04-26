import { useRef } from 'react';
import { useApp } from '../../providers/AppProvider';
import { Header } from '../../components/layout/Header';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card, Button } from '../../components/common';
import { exportTransactionsToCSV, exportAccountsToCSV, exportTransactionsToExcel, exportAccountsToExcel, importFromCSV } from '../../../core/services/exportService';
import { storageService, STORES } from '../../../core/services/storageService';
import styles from './Settings.module.css';

export function Settings() {
  const { accounts, transactions, refreshAll } = useApp();
  const fileInputRef = useRef(null);

  const handleExportTransactionsCSV = () => {
    if (transactions.length === 0) {
      alert('暂无交易记录可导出');
      return;
    }
    exportTransactionsToCSV(transactions, accounts);
  };

  const handleExportAccountsCSV = () => {
    if (accounts.length === 0) {
      alert('暂无账户可导出');
      return;
    }
    exportAccountsToCSV(accounts);
  };

  const handleExportTransactionsExcel = () => {
    if (transactions.length === 0) {
      alert('暂无交易记录可导出');
      return;
    }
    exportTransactionsToExcel(transactions, accounts);
  };

  const handleExportAccountsExcel = () => {
    if (accounts.length === 0) {
      alert('暂无账户可导出');
      return;
    }
    exportAccountsToExcel(accounts);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const result = await importFromCSV(file);
      alert(`成功解析 ${result.data.length} 条记录`);
    } catch (error) {
      console.error('Import failed:', error);
      alert('导入失败，请检查文件格式');
    }

    e.target.value = '';
  };

  const handleClearAllData = async () => {
    if (!confirm('确定要清除所有数据吗？此操作不可撤销！')) {
      return;
    }

    try {
      await storageService.clearStore(STORES.TRANSACTIONS);
      await storageService.clearStore(STORES.ACCOUNTS);
      await storageService.clearStore(STORES.BUDGETS);
      await refreshAll();
      alert('所有数据已清除');
    } catch (error) {
      console.error('Clear data failed:', error);
      alert('清除数据失败');
    }
  };

  return (
    <>
      <Header title="设置中心" subtitle="管理您的数据与偏好设置" />
      <PageContainer>
        <div className={styles.settingsPage}>
          <Card title="数据导出" className={styles.section}>
            <p className={styles.description}>
              将您的数据导出为CSV或Excel格式，方便备份或在其他工具中使用。
            </p>
            <div className={styles.buttonGroup}>
              <Button variant="outline" onClick={handleExportTransactionsCSV}>
                📄 导出交易记录 (CSV)
              </Button>
              <Button variant="outline" onClick={handleExportAccountsCSV}>
                📄 导出账户 (CSV)
              </Button>
              <Button variant="outline" onClick={handleExportTransactionsExcel}>
                📊 导出交易记录 (Excel)
              </Button>
              <Button variant="outline" onClick={handleExportAccountsExcel}>
                📊 导出账户 (Excel)
              </Button>
            </div>
          </Card>

          <Card title="数据导入" className={styles.section}>
            <p className={styles.description}>
              从CSV文件导入数据。请确保文件格式正确。
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            <Button variant="outline" onClick={handleImportClick}>
              📥 导入CSV文件
            </Button>
          </Card>

          <Card title="数据统计" className={styles.section}>
            <div className={styles.statsGrid}>
              <div className={styles.statItem}>
                <span className={styles.statValue}>{accounts.length}</span>
                <span className={styles.statLabel}>账户数量</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statValue}>{transactions.length}</span>
                <span className={styles.statLabel}>交易记录</span>
              </div>
            </div>
          </Card>

          <Card title="危险操作" className={styles.section}>
            <p className={styles.description}>
              清除所有数据将删除所有账户、交易记录和预算设置。此操作不可撤销，请谨慎操作。
            </p>
            <Button variant="danger" onClick={handleClearAllData}>
              🗑️ 清除所有数据
            </Button>
          </Card>

          <Card title="关于" className={styles.section}>
            <p className={styles.description}>
              个人资产管家 v1.0.0
            </p>
            <p className={styles.description}>
              帮助您轻松管理个人资产与收支的Web应用。
            </p>
          </Card>
        </div>
      </PageContainer>
    </>
  );
}
