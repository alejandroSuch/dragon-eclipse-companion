import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import SpecialAbilityAlert from '../SpecialAbilityAlert';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('SpecialAbilityAlert', () => {
  it('renders the alert with role="alert"', () => {
    renderWithI18n(<SpecialAbilityAlert />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('displays the special ability text', () => {
    renderWithI18n(<SpecialAbilityAlert />);

    expect(screen.getByText(/special ability/i)).toBeInTheDocument();
  });
});
