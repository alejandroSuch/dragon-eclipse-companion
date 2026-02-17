import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameStore } from '@/stores';
import ExplorationTree from '@/components/exploration/ExplorationTree';
import AddScriptModal from '@/components/exploration/AddScriptModal';
import EditNotesModal from '@/components/exploration/EditNotesModal';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import Toast, { ToastType } from '@/components/common/Toast';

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
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const [isTooltipExiting, setIsTooltipExiting] = useState(false);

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

  const handleTooltipEnter = () => {
    setIsTooltipExiting(false);
    setIsTooltipVisible(true);
  };

  const handleTooltipLeave = () => {
    setIsTooltipExiting(true);
    setTimeout(() => {
      setIsTooltipVisible(false);
      setIsTooltipExiting(false);
    }, 300); // Match animation duration
  };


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
      <button
        onClick={() => setIsAddModalOpen(true)}
        onMouseEnter={handleTooltipEnter}
        onMouseLeave={handleTooltipLeave}
        className="fixed bottom-6 right-6 z-10 w-14 h-14 bg-primary text-white rounded-full shadow-lg hover:shadow-xl hover:bg-primary-hover transition-all flex items-center justify-center group"
        aria-label={t('exploration.add_script')}
      >
        {/* Plus icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 group-hover:rotate-90 transition-transform duration-300"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 4v16m8-8H4"
          />
        </svg>

        {/* Tooltip with CSS animations */}
        {isTooltipVisible && (
          <span
            style={{
              animation: isTooltipExiting ? 'tooltip-out 0.3s ease-in forwards' : 'tooltip-in 0.3s ease-out forwards'
            }}
            className="absolute right-full mr-3 px-3 py-2 bg-gray-800 text-white text-sm rounded whitespace-nowrap pointer-events-none"
          >
            {t('exploration.add_script')}
          </span>
        )}
      </button>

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

