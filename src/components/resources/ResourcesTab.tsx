import { useTranslation } from 'react-i18next';
import { useGameStore } from '@/stores/gameStore';
import PersistentResources from './PersistentResources';
import ScenarioResources from './ScenarioResources';
import StatusList from './StatusList';
import QuickNotes from './QuickNotes';

export default function ResourcesTab() {
  const { t } = useTranslation();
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

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold">{t('navigation.resources')}</h2>

      <PersistentResources
        silver={resources.persistent.silver}
        essence={resources.persistent.essence}
        onSilverChange={updatePersistentSilver}
        onEssenceChange={updateEssence}
      />

      <ScenarioResources
        resources={resources.scenario}
        onUpdate={updateScenarioResource}
        onAddCustom={addCustomToken}
        onDeleteCustom={deleteCustomToken}
      />

      <StatusList
        statuses={resources.statuses}
        onAdd={addStatus}
        onUpdate={updateStatusProgress}
        onEdit={editStatus}
        onDelete={deleteStatus}
      />

      <QuickNotes
        notes={resources.notes}
        onChange={updateNotes}
      />
    </div>
  );
}
