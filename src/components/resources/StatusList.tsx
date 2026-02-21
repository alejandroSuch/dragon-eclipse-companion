import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Status } from '@/types';
import StatusItem from './StatusItem';
import AddStatusModal from './AddStatusModal';
import SectionHeader from '@/components/common/SectionHeader';
import ConfirmDialog from '@/components/common/ConfirmDialog';

interface StatusListProps {
  statuses: Status[];
  onAdd: (status: Omit<Status, 'id' | 'createdAt'>) => void;
  onUpdate: (id: string, currentPart: number) => void;
  onEdit: (id: string, data: Omit<Status, 'id' | 'createdAt'>) => void;
  onDelete: (id: string) => void;
}

export default function StatusList({
  statuses,
  onAdd,
  onUpdate,
  onEdit,
  onDelete,
}: StatusListProps) {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStatus, setEditingStatus] = useState<Status | undefined>(undefined);
  const [deleteConfirm, setDeleteConfirm] = useState<Status | null>(null);

  const sorted = [...statuses].sort((a, b) => a.name.localeCompare(b.name));

  const handleOpenAdd = () => {
    setEditingStatus(undefined);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (status: Status) => {
    setEditingStatus(status);
    setIsModalOpen(true);
  };

  const handleModalSave = (data: Omit<Status, 'id' | 'createdAt'>) => {
    if (editingStatus) {
      onEdit(editingStatus.id, data);
    } else {
      onAdd(data);
    }
    setIsModalOpen(false);
    setEditingStatus(undefined);
  };

  const handleDeleteConfirm = () => {
    if (deleteConfirm) {
      onDelete(deleteConfirm.id);
      setDeleteConfirm(null);
    }
  };

  return (
    <div className="border-2 border-violet-400 dark:border-neon-purple/50 rounded-xl p-5 space-y-4 bg-white dark:bg-dark-surface/50 transition-colors">
      {/* Section header */}
      <SectionHeader
        icon="📖"
        title={t('resources.statuses')}
        variant="highlight"
        action={{ label: `+ ${t('resources.add_status')}`, onClick: handleOpenAdd }}
      />

      {/* Status list */}
      {sorted.length === 0 ? (
        <p className="text-sm text-gray-400 dark:text-gray-600 text-center py-4">
          {t('resources.add_status')}…
        </p>
      ) : (
        <div className="space-y-3">
          {sorted.map((status) => (
            <StatusItem
              key={status.id}
              status={status}
              onTogglePart={(part) => onUpdate(status.id, part)}
              onEdit={() => handleOpenEdit(status)}
              onDelete={() => setDeleteConfirm(status)}
            />
          ))}
        </div>
      )}

      {/* Add / Edit modal */}
      <AddStatusModal
        isOpen={isModalOpen}
        status={editingStatus}
        onSave={handleModalSave}
        onClose={() => {
          setIsModalOpen(false);
          setEditingStatus(undefined);
        }}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirm !== null}
        title={t('common.delete')}
        message={deleteConfirm ? t('resources.delete_status_confirm', { name: deleteConfirm.name }) : ''}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteConfirm(null)}
        confirmText={t('common.delete')}
        confirmVariant="danger"
      />
    </div>
  );
}
