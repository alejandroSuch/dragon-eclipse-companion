import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { useGameStore } from '@/stores/gameStore';
import { containerVariants, itemVariants } from '@/utils/animations';
import PersistentResources from './PersistentResources';
import ScenarioResources from './ScenarioResources';
import StatusList from './StatusList';
import QuickNotes from './QuickNotes';

export default function ResourcesTab() {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const resources = useGameStore((state) => state.resources);
  const updatePersistentSilver = useGameStore((state) => state.updatePersistentSilver);
  const updateEssence = useGameStore((state) => state.updateEssence);
  const updateScenarioResource = useGameStore((state) => state.updateScenarioResource);
  const addCustomToken = useGameStore((state) => state.addCustomToken);
  const deleteCustomToken = useGameStore((state) => state.deleteCustomToken);
  const addStatus = useGameStore((state) => state.addStatus);
  const updateStatusProgress = useGameStore((state) => state.updateStatusProgress);
  const editStatus = useGameStore((state) => state.editStatus);
  const deleteStatus = useGameStore((state) => state.deleteStatus);
  const updateNotes = useGameStore((state) => state.updateNotes);

  const mv = shouldReduceMotion ? undefined : itemVariants;
  const cv = shouldReduceMotion ? undefined : containerVariants;

  return (
    <motion.div
      variants={cv}
      initial="hidden"
      animate="visible"
      className="p-4 md:p-6 max-w-2xl mx-auto space-y-6"
    >
      <motion.h2 variants={mv} className="text-2xl font-bold">
        {t('navigation.resources')}
      </motion.h2>

      <motion.div variants={mv}>
        <PersistentResources
          silver={resources.persistent.silver}
          essence={resources.persistent.essence}
          onSilverChange={updatePersistentSilver}
          onEssenceChange={updateEssence}
        />
      </motion.div>

      <motion.div variants={mv}>
        <ScenarioResources
          resources={resources.scenario}
          onUpdate={updateScenarioResource}
          onAddCustom={addCustomToken}
          onDeleteCustom={deleteCustomToken}
        />
      </motion.div>

      <motion.div variants={mv}>
        <StatusList
          statuses={resources.statuses}
          onAdd={addStatus}
          onUpdate={updateStatusProgress}
          onEdit={editStatus}
          onDelete={deleteStatus}
        />
      </motion.div>

      <motion.div variants={mv}>
        <QuickNotes
          notes={resources.notes}
          onChange={updateNotes}
        />
      </motion.div>
    </motion.div>
  );
}
