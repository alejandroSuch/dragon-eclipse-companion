import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import LanguageSelector from '../LanguageSelector';

// Helper to render with i18n context
const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('LanguageSelector', () => {
  beforeEach(async () => {
    // Reset to English before each test
    await i18n.changeLanguage('en');
    localStorage.clear();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      renderWithI18n(<LanguageSelector />);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should show current language flag', () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button');
      expect(button.textContent).toContain('🇬🇧');
    });

    it('should show language code in desktop view', () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button');
      expect(button.textContent).toContain('EN');
    });

    it('should have dropdown arrow', () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button');
      // Check for SVG arrow
      expect(button.querySelector('svg')).toBeInTheDocument();
    });
  });

  describe('Dropdown Interaction', () => {
    it('should open dropdown when clicked', async () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });

      fireEvent.click(button);

      await waitFor(() => {
        expect(screen.getByText('English')).toBeInTheDocument();
        expect(screen.getByText('Español')).toBeInTheDocument();
      });
    });

    it('should close dropdown when clicking outside', async () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });

      // Open dropdown
      fireEvent.click(button);
      await waitFor(() => expect(screen.getByText('English')).toBeInTheDocument());

      // Click outside
      fireEvent.mouseDown(document.body);

      await waitFor(() => {
        expect(screen.queryByText('English')).not.toBeInTheDocument();
      });
    });

    it('should show checkmark on current language', async () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });

      fireEvent.click(button);

      await waitFor(() => {
        const englishOption = screen.getByText('English').closest('button');
        expect(englishOption?.querySelector('svg')).toBeInTheDocument();
      });
    });
  });

  describe('Language Switching', () => {
    it('should switch to Spanish when clicking Spanish option', async () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });

      // Open dropdown
      fireEvent.click(button);

      // Click Spanish
      await waitFor(() => {
        const spanishOption = screen.getByText('Español');
        fireEvent.click(spanishOption);
      });

      await waitFor(() => {
        expect(i18n.language).toBe('es');
      });
    });

    it('should update UI after switching language', async () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });

      // Switch to Spanish
      fireEvent.click(button);
      await waitFor(() => {
        fireEvent.click(screen.getByText('Español'));
      });

      // Check button shows Spanish flag
      await waitFor(() => {
        expect(button.textContent).toContain('🇪🇸');
        expect(button.textContent).toContain('ES');
      });
    });

    it('should close dropdown after selecting language', async () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });

      fireEvent.click(button);
      await waitFor(() => {
        fireEvent.click(screen.getByText('Español'));
      });

      await waitFor(() => {
        expect(screen.queryByText('English')).not.toBeInTheDocument();
      });
    });

    it('should persist language selection to localStorage', async () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });

      fireEvent.click(button);
      await waitFor(() => {
        fireEvent.click(screen.getByText('Español'));
      });

      await waitFor(() => {
        const stored = localStorage.getItem('dragon-eclipse:language');
        expect(stored).toBe('es');
      });
    });
  });

  describe('Accessibility', () => {
    it('should have aria-label', () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });
      expect(button).toHaveAttribute('aria-label');
    });

    it('should have aria-expanded attribute', () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });
      expect(button).toHaveAttribute('aria-expanded', 'false');

      fireEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('should be keyboard accessible', async () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });

      // Focus the button
      button.focus();
      expect(button).toHaveFocus();

      // Open with Enter
      fireEvent.keyDown(button, { key: 'Enter' });
      await waitFor(() => {
        expect(screen.getByText('English')).toBeInTheDocument();
      });
    });

    it('should have minimum touch target size', () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });
      const classes = button.className;
      expect(classes).toContain('min-h-[44px]');
      expect(classes).toContain('min-w-[44px]');
    });
  });

  describe('Styling', () => {
    it('should use primary color for button', () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });
      expect(button.className).toContain('bg-primary');
    });

    it('should highlight selected language', async () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });

      fireEvent.click(button);

      await waitFor(() => {
        const englishOption = screen.getByText('English').closest('button');
        expect(englishOption?.className).toContain('bg-primary-light');
      });
    });

    it('should rotate arrow when open', async () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });
      const arrow = button.querySelector('svg');

      expect(arrow?.classList.contains('rotate-180')).toBe(false);

      fireEvent.click(button);

      await waitFor(() => {
        expect(arrow?.classList.contains('rotate-180')).toBe(true);
      });
    });
  });

  describe('Both Languages', () => {
    it('should list both English and Spanish', async () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });

      fireEvent.click(button);

      await waitFor(() => {
        expect(screen.getByText('English')).toBeInTheDocument();
        expect(screen.getByText('Español')).toBeInTheDocument();
      });
    });

    it('should show correct flags for both languages', async () => {
      renderWithI18n(<LanguageSelector />);
      const button = screen.getByRole('button', { name: /select language/i });

      fireEvent.click(button);

      await waitFor(() => {
        const dropdown = button.nextElementSibling;
        expect(dropdown?.textContent).toContain('🇬🇧');
        expect(dropdown?.textContent).toContain('🇪🇸');
      });
    });
  });
});

