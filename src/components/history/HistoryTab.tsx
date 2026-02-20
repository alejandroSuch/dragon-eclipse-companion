import { useState } from 'react';
import { useGameStore } from '@/stores/gameStore';
import type { CombatRecord } from '@/types';
import CombatHistory from './CombatHistory';
import CombatDetailsModal from './CombatDetailsModal';

export default function HistoryTab() {
  const combats = useGameStore((state) => state.history.combats);
  const updateCombatNotes = useGameStore((state) => state.updateCombatNotes);
  const deleteCombatRecord = useGameStore((state) => state.deleteCombatRecord);

  const [selectedCombat, setSelectedCombat] = useState<CombatRecord | null>(null);

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-6 max-w-4xl mx-auto">
          <CombatHistory
            combats={combats}
            onCombatClick={setSelectedCombat}
          />
        </div>
      </div>

      <CombatDetailsModal
        isOpen={selectedCombat !== null}
        combat={selectedCombat}
        onClose={() => setSelectedCombat(null)}
        onUpdateNotes={updateCombatNotes}
        onDelete={(id) => {
          deleteCombatRecord(id);
          setSelectedCombat(null);
        }}
      />
    </div>
  );
}
