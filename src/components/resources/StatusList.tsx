import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Status } from '@/types';
import StatusItem from './StatusItem';
import AddStatusModal from './AddStatusModal';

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
    <div className="border-2 border-violet-400 rounded-xl p-5 space-y-4">
      {/* Section header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg" aria-hidden="true">📖</span>
          <h3 className="font-semibold text-violet-600 text-base">
            {t('resources.statuses')}
          </h3>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-3 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors min-h-[40px]"
        >
          + {t('resources.add_status')}
        </button>
      </div>

      {/* Status list */}
      {sorted.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-4">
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
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm mx-4 p-6 space-y-4">
            <p className="text-center text-gray-800">
              {t('resources.delete_status_confirm', { name: deleteConfirm.name })}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors min-h-[44px]"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors min-h-[44px]"
              >
                {t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
