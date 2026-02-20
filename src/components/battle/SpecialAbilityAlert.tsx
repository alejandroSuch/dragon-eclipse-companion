import { useTranslation } from 'react-i18next';

export default function SpecialAbilityAlert() {
  const { t } = useTranslation();

  return (
    <div
      className="bg-yellow-100 border-2 border-yellow-400 rounded-lg p-4 text-center animate-pulse"
      role="alert"
    >
      <p className="text-yellow-800 font-bold text-lg">
        {t('battle.special_ability_alert')}
      </p>
    </div>
  );
}
