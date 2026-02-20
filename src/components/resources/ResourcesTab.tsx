import { useTranslation } from 'react-i18next';
import { useGameStore } from '@/stores/gameStore';
import PersistentResources from './PersistentResources';

export default function ResourcesTab() {
  const { t } = useTranslation();
  const resources = useGameStore((state) => state.resources);
  const updatePersistentSilver = useGameStore((state) => state.updatePersistentSilver);
  const updateEssence = useGameStore((state) => state.updateEssence);

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold">{t('navigation.resources')}</h2>

      <PersistentResources
        silver={resources.persistent.silver}
        essence={resources.persistent.essence}
        onSilverChange={updatePersistentSilver}
        onEssenceChange={updateEssence}
      />
    </div>
  );
}
