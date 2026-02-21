import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useGameStore } from '@/stores/gameStore';
import { itemVariants } from '@/utils/animations';
import type { CombatRecord } from '@/types';
import CombatHistory from './CombatHistory';
import CombatDetailsModal from './CombatDetailsModal';

export default function HistoryTab() {
  const shouldReduceMotion = useReducedMotion();
  const combats = useGameStore((state) => state.history.combats);
  const updateCombatNotes = useGameStore((state) => state.updateCombatNotes);
  const deleteCombatRecord = useGameStore((state) => state.deleteCombatRecord);

  const [selectedCombat, setSelectedCombat] = useState<CombatRecord | null>(null);

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto">
        <motion.div
          variants={shouldReduceMotion ? undefined : itemVariants}
          initial="hidden"
          animate="visible"
          className="p-4 md:p-6 max-w-4xl mx-auto"
        >
          <CombatHistory
            combats={combats}
            onCombatClick={setSelectedCombat}
          />
        </motion.div>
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
