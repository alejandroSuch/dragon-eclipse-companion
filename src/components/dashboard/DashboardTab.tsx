import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion, type Variants, type Transition } from 'framer-motion';
import { useGameStore } from '@/stores';
import BentoGrid from './BentoGrid';
import ActiveMystlingsCard from './cards/ActiveMystlingsCard';
import ScenarioCard from './cards/ScenarioCard';
import ResourcesCard from './cards/ResourcesCard';
import QuickNotesCard from './cards/QuickNotesCard';
import RecentCombatsCard from './cards/RecentCombatsCard';

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.05,
    } as Transition,
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } as Transition },
};

export default function DashboardTab() {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();

  const activeMystlings = useGameStore((s) => s.mystlings.roster.filter((m) => m.isActive));
  const currentScenario = useGameStore((s) => s.meta.currentScenario);
  const persistent = useGameStore((s) => s.resources.persistent);
  const notes = useGameStore((s) => s.resources.notes);
  const recentCombats = useGameStore((s) => [...s.history.combats].reverse().slice(0, 3));
  const latestScript = useGameStore((s) => {
    const tree = s.exploration.tree;
    if (tree.length === 0) return null;
    return tree.reduce((a, b) => (b.timestamp > a.timestamp ? b : a));
  });

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {t('dashboard.title')}
        </h2>
      </div>

      <motion.div
        variants={shouldReduceMotion ? undefined : containerVariants}
        initial={shouldReduceMotion ? undefined : 'hidden'}
        animate={shouldReduceMotion ? undefined : 'visible'}
      >
        <BentoGrid>
          <motion.div variants={shouldReduceMotion ? undefined : cardVariants} className="col-span-1 sm:col-span-2">
            <ActiveMystlingsCard mystlings={activeMystlings} />
          </motion.div>

          <motion.div variants={shouldReduceMotion ? undefined : cardVariants} className="col-span-1 sm:col-span-2 lg:col-span-1">
            <ResourcesCard
              silver={persistent.silver}
              essence={persistent.essence}
            />
          </motion.div>

          <motion.div variants={shouldReduceMotion ? undefined : cardVariants} className="col-span-1 sm:col-span-2">
            <ScenarioCard
              currentScenario={currentScenario}
              latestScript={latestScript}
            />
          </motion.div>

          <motion.div variants={shouldReduceMotion ? undefined : cardVariants} className="col-span-1 sm:col-span-2 lg:col-span-1">
            <RecentCombatsCard combats={recentCombats} />
          </motion.div>

          <motion.div variants={shouldReduceMotion ? undefined : cardVariants} className="col-span-1 sm:col-span-2 lg:col-span-3">
            <QuickNotesCard notes={notes} />
          </motion.div>
        </BentoGrid>
      </motion.div>
    </div>
  );
}
