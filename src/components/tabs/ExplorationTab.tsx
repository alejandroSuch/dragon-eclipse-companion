import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameStore } from '@/stores';
import ExplorationTree from '@/components/exploration/ExplorationTree';
import AddScriptModal from '@/components/exploration/AddScriptModal';
import EditNotesModal from '@/components/exploration/EditNotesModal';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import Toast, { ToastType } from '@/components/common/Toast';
import FAB from '@/components/common/FAB';

interface ToastState {
  message: string;
  type: ToastType;
}

export default function ExplorationTab() {
  const { t } = useTranslation();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const explorationTree = useGameStore((state) => state.exploration.tree);
  const addScriptNode = useGameStore((state) => state.addScriptNode);
  const updateScriptNode = useGameStore((state) => state.updateScriptNode);
  const deleteScriptNode = useGameStore((state) => state.deleteScriptNode);

  // Find the latest node (most recent timestamp)
  const latestNode = explorationTree.length > 0
    ? explorationTree.reduce((latest, current) =>
        current.timestamp > latest.timestamp ? current : latest
      )
    : null;

  const handleNodeClick = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    setIsEditModalOpen(true);
  };

  const handleSaveScript = (scriptId: string, notes: string) => {
    // Find the latest leaf node to use as parent
    const leafNodes = explorationTree.filter(node => node.children.length === 0);
    const latestLeaf = leafNodes.length > 0
      ? leafNodes.reduce((latest, current) =>
          current.timestamp > latest.timestamp ? current : latest
        )
      : null;

    addScriptNode(scriptId, notes, latestLeaf?.id);

    setToast({
      message: t('exploration.add_script_success'),
      type: 'success',
    });
  };

  const handleUpdateNotes = (notes: string) => {
    if (selectedNodeId) {
      updateScriptNode(selectedNodeId, notes);
      setToast({
        message: t('exploration.notes_updated_success'),
        type: 'success',
      });
    }
  };

  const handleDeleteLatest = () => {
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (latestNode) {
      deleteScriptNode(latestNode.id);
      setToast({
        message: t('exploration.script_deleted_success'),
        type: 'success',
      });
    }
    setIsDeleteDialogOpen(false);
  };

  const selectedNode = selectedNodeId
    ? explorationTree.find(node => node.id === selectedNodeId)
    : null;

  return (
    <div className="h-full flex flex-col relative">
      {/* Floating Action Button (FAB) */}
      <FAB onClick={() => setIsAddModalOpen(true)} label={t('exploration.add_script')} />

      {/* Tree */}
      <div className="flex-1 overflow-hidden">
        <ExplorationTree
          nodes={explorationTree}
          onNodeClick={handleNodeClick}
          onDeleteLatest={handleDeleteLatest}
        />
      </div>

      {/* Add Script Modal */}
      <AddScriptModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleSaveScript}
      />

      {/* Edit Notes Modal */}
      {selectedNode && (
        <EditNotesModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedNodeId(null);
          }}
          onSave={handleUpdateNotes}
          scriptId={selectedNode.scriptId}
          currentNotes={selectedNode.notes}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        title={latestNode ? `${t('exploration.delete_script')} ${latestNode.scriptId}` : t('exploration.delete_latest')}
        message={t('exploration.delete_script_confirm')}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteDialogOpen(false)}
      />

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

