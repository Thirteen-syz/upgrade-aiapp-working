import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccounts, useApp } from '../../providers/AppProvider';
import { Header } from '../../components/layout/Header';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card, Button, Modal, Input, Select, EmptyState } from '../../components/common';
import { accountRepository } from '../../../data/repositories/accountRepository';
import { transactionRepository } from '../../../data/repositories/transactionRepository';
import { ACCOUNT_TYPES } from '../../../core/constants/accountTypes';
import { formatCurrency, formatDate } from '../../../core/utils/formatters';
import { validateAccount } from '../../../core/utils/validators';
import styles from './Accounts.module.css';

export function Accounts() {
  const navigate = useNavigate();
  const { accounts, refreshAccounts, refreshTransactions } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    initialBalance: '',
    color: '#4F46E5',
    icon: '💵'
  });
  const [errors, setErrors] = useState({});
  const [deleteModal, setDeleteModal] = useState({ show: false, account: null });

  const handleOpenModal = (account = null) => {
    if (account) {
      setEditingAccount(account);
      setFormData({
        name: account.name,
        type: account.type,
        initialBalance: account.initialBalance.toString(),
        color: account.color,
        icon: account.icon
      });
    } else {
      setEditingAccount(null);
      setFormData({
        name: '',
        type: '',
        initialBalance: '',
        color: '#4F46E5',
        icon: '💵'
      });
    }
    setErrors({});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingAccount(null);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleTypeChange = (typeId) => {
    const accountType = ACCOUNT_TYPES.find(t => t.id === typeId);
    setFormData(prev => ({
      ...prev,
      type: typeId,
      icon: accountType?.icon || prev.icon,
      color: accountType?.color || prev.color
    }));
  };

  const handleSubmit = async () => {
    const validation = validateAccount(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    try {
      if (editingAccount) {
        await accountRepository.update(editingAccount.id, {
          name: formData.name,
          type: formData.type,
          initialBalance: parseFloat(formData.initialBalance) || 0
        });
      } else {
        await accountRepository.create({
          name: formData.name,
          type: formData.type,
          initialBalance: parseFloat(formData.initialBalance) || 0,
          balance: parseFloat(formData.initialBalance) || 0,
          color: formData.color,
          icon: formData.icon
        });
      }

      const allTransactions = await transactionRepository.getAll();
      await accountRepository.recalculateAllBalances(allTransactions);
      await refreshAccounts();
      await refreshTransactions();
      handleCloseModal();
    } catch (error) {
      console.error('Failed to save account:', error);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.account) return;

    try {
      await accountRepository.delete(deleteModal.account.id);
      await refreshAccounts();
      setDeleteModal({ show: false, account: null });
    } catch (error) {
      console.error('Failed to delete account:', error);
    }
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  return (
    <>
      <Header
        title="账户管理"
        subtitle={`共 ${accounts.length} 个账户`}
        actions={<Button onClick={() => handleOpenModal()} icon="➕">新建账户</Button>}
      />
      <PageContainer>
        <div className={styles.accountsPage}>
          <Card className={styles.totalCard}>
            <div className={styles.totalInfo}>
              <span className={styles.totalLabel}>账户总余额</span>
              <span className={styles.totalValue}>{formatCurrency(totalBalance)}</span>
            </div>
          </Card>

          {accounts.length > 0 ? (
            <div className={styles.accountGrid}>
              {accounts.map(account => {
                const accountType = ACCOUNT_TYPES.find(t => t.id === account.type);
                return (
                  <Card key={account.id} className={styles.accountCard} hoverable>
                    <div className={styles.accountHeader}>
                      <div className={styles.accountIcon} style={{ backgroundColor: account.color + '20' }}>
                        <span style={{ fontSize: '1.5rem' }}>{account.icon}</span>
                      </div>
                      <div className={styles.accountMenu}>
                        <button className={styles.menuBtn} onClick={() => handleOpenModal(account)}>✏️</button>
                        <button className={styles.menuBtn} onClick={() => setDeleteModal({ show: true, account })}>🗑️</button>
                      </div>
                    </div>
                    <div className={styles.accountInfo}>
                      <h3 className={styles.accountName}>{account.name}</h3>
                      <span className={styles.accountType}>{accountType?.name || account.type}</span>
                    </div>
                    <div className={styles.accountBalance}>
                      <span className={styles.balanceLabel}>余额</span>
                      <span className={styles.balanceValue}>{formatCurrency(account.balance)}</span>
                    </div>
                    <div className={styles.accountMeta}>
                      <span>创建于 {formatDate(account.createdAt, 'date')}</span>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon="💼"
              title="暂无账户"
              description="创建您的第一个账户来开始管理资产"
              actionLabel="新建账户"
              action={() => handleOpenModal()}
            />
          )}
        </div>

        <Modal
          isOpen={showModal}
          onClose={handleCloseModal}
          title={editingAccount ? '编辑账户' : '新建账户'}
        >
          <div className={styles.form}>
            <Input
              label="账户名称"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              error={errors.name}
              placeholder="例如：我的银行卡"
            />
            <Select
              label="账户类型"
              value={formData.type}
              onChange={(e) => handleTypeChange(e.target.value)}
              options={ACCOUNT_TYPES.map(t => ({ value: t.id, label: `${t.icon} ${t.name}` }))}
              error={errors.type}
              placeholder="选择账户类型"
            />
            <Input
              label="初始余额"
              type="number"
              value={formData.initialBalance}
              onChange={(e) => handleInputChange('initialBalance', e.target.value)}
              error={errors.initialBalance}
              placeholder="0.00"
            />
            <div className={styles.formActions}>
              <Button variant="secondary" onClick={handleCloseModal}>取消</Button>
              <Button onClick={handleSubmit}>{editingAccount ? '保存' : '创建'}</Button>
            </div>
          </div>
        </Modal>

        <Modal
          isOpen={deleteModal.show}
          onClose={() => setDeleteModal({ show: false, account: null })}
          title="删除账户"
          size="sm"
        >
          <p>确定要删除账户 "{deleteModal.account?.name}" 吗？此操作不可撤销。</p>
          <div className={styles.deleteActions}>
            <Button variant="secondary" onClick={() => setDeleteModal({ show: false, account: null })}>取消</Button>
            <Button variant="danger" onClick={handleDelete}>删除</Button>
          </div>
        </Modal>
      </PageContainer>
    </>
  );
}
