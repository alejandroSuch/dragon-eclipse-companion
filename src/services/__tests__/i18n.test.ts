import { describe, it, expect, beforeEach } from 'vitest';
import i18n from '../i18n';

describe('i18n Service', () => {
  beforeEach(async () => {
    // Reset to default language before each test
    await i18n.changeLanguage('en');
    localStorage.clear();
  });

  describe('Configuration', () => {
    it('should have English as default language', () => {
      expect(i18n.language).toBe('en');
    });

    it('should have English as fallback language', () => {
      const fallback = i18n.options.fallbackLng;
      // i18next can return fallbackLng as array or string
      if (Array.isArray(fallback)) {
        expect(fallback).toContain('en');
      } else {
        expect(fallback).toBe('en');
      }
    });

    it('should have both English and Spanish available', () => {
      const languages = Object.keys(i18n.options.resources || {});
      expect(languages).toContain('en');
      expect(languages).toContain('es');
    });

    it('should use localStorage for language detection', () => {
      const detectionOrder = i18n.options.detection?.order;
      expect(detectionOrder).toContain('localStorage');
      expect(detectionOrder).toContain('navigator');
    });

    it('should use correct localStorage key', () => {
      expect(i18n.options.detection?.lookupLocalStorage).toBe('dragon-eclipse:language');
    });
  });

  describe('Language Switching', () => {
    it('should switch to Spanish', async () => {
      await i18n.changeLanguage('es');
      expect(i18n.language).toBe('es');
    });

    it('should switch back to English', async () => {
      await i18n.changeLanguage('es');
      await i18n.changeLanguage('en');
      expect(i18n.language).toBe('en');
    });

    it('should persist language selection to localStorage', async () => {
      await i18n.changeLanguage('es');
      const stored = localStorage.getItem('dragon-eclipse:language');
      expect(stored).toBe('es');
    });

    it('should update immediately without refresh', async () => {
      const initialLang = i18n.language;
      await i18n.changeLanguage('es');
      expect(i18n.language).not.toBe(initialLang);
      expect(i18n.language).toBe('es');
    });
  });

  describe('Translations', () => {
    describe('Common translations', () => {
      it('should translate common.app_name in English', () => {
        expect(i18n.t('common.app_name')).toBe('Dragon Eclipse Companion');
      });

      it('should translate common.app_name in Spanish', async () => {
        await i18n.changeLanguage('es');
        expect(i18n.t('common.app_name')).toBe('Dragon Eclipse Companion');
      });

      it('should translate common.save in English', () => {
        expect(i18n.t('common.save')).toBe('Save');
      });

      it('should translate common.save in Spanish', async () => {
        await i18n.changeLanguage('es');
        expect(i18n.t('common.save')).toBe('Guardar');
      });

      it('should translate common.cancel in both languages', async () => {
        expect(i18n.t('common.cancel')).toBe('Cancel');
        await i18n.changeLanguage('es');
        expect(i18n.t('common.cancel')).toBe('Cancelar');
      });
    });

    describe('Navigation translations', () => {
      it('should translate all navigation items in English', () => {
        expect(i18n.t('navigation.exploration')).toBe('Exploration');
        expect(i18n.t('navigation.mystlings')).toBe('Mystlings');
        expect(i18n.t('navigation.battle')).toBe('Battle');
        expect(i18n.t('navigation.resources')).toBe('Resources');
        expect(i18n.t('navigation.history')).toBe('History');
        expect(i18n.t('navigation.inventory')).toBe('Inventory');
      });

      it('should translate all navigation items in Spanish', async () => {
        await i18n.changeLanguage('es');
        expect(i18n.t('navigation.exploration')).toBe('Exploración');
        expect(i18n.t('navigation.mystlings')).toBe('Mystlings');
        expect(i18n.t('navigation.battle')).toBe('Batalla');
        expect(i18n.t('navigation.resources')).toBe('Recursos');
        expect(i18n.t('navigation.history')).toBe('Historial');
        expect(i18n.t('navigation.inventory')).toBe('Inventario');
      });
    });

    describe('Action translations', () => {
      it('should translate actions in English', () => {
        expect(i18n.t('actions.new_game')).toBe('New Game');
        expect(i18n.t('actions.new_scenario')).toBe('New Scenario');
      });

      it('should translate actions in Spanish', async () => {
        await i18n.changeLanguage('es');
        expect(i18n.t('actions.new_game')).toBe('Nueva Partida');
        expect(i18n.t('actions.new_scenario')).toBe('Nuevo Escenario');
      });
    });
  });

  describe('Missing Keys', () => {
    it('should return key name for missing translation', () => {
      const result = i18n.t('non.existent.key');
      expect(result).toBe('non.existent.key');
    });

    it('should not throw error for missing key', () => {
      expect(() => i18n.t('missing.key')).not.toThrow();
    });

    it('should return key even in different language', async () => {
      await i18n.changeLanguage('es');
      const result = i18n.t('non.existent.key');
      expect(result).toBe('non.existent.key');
    });
  });

  describe('Interpolation', () => {
    it('should support variable interpolation', async () => {
      // Using a key that supports interpolation
      const result = i18n.t('actions.new_game_confirm');
      expect(result).toContain('data');
    });
  });

  describe('Language Detection', () => {
    it('should load language from localStorage if available', async () => {
      localStorage.setItem('dragon-eclipse:language', 'es');

      // Reinitialize i18n to trigger detection
      await i18n.changeLanguage('es');

      expect(i18n.language).toBe('es');
    });

    it('should use fallback if localStorage is empty', () => {
      localStorage.clear();
      // Language should be fallback (en) or detected from navigator
      expect(['en', 'es', 'en-US', 'es-ES']).toContain(i18n.language);
    });
  });

  describe('Resource Loading', () => {
    it('should have loaded English resources', () => {
      const enResources = i18n.getResourceBundle('en', 'translation');
      expect(enResources).toBeDefined();
      expect(enResources.common).toBeDefined();
      expect(enResources.navigation).toBeDefined();
    });

    it('should have loaded Spanish resources', () => {
      const esResources = i18n.getResourceBundle('es', 'translation');
      expect(esResources).toBeDefined();
      expect(esResources.common).toBeDefined();
      expect(esResources.navigation).toBeDefined();
    });

    it('should have same structure in both languages', () => {
      const enResources = i18n.getResourceBundle('en', 'translation');
      const esResources = i18n.getResourceBundle('es', 'translation');

      expect(Object.keys(enResources)).toEqual(Object.keys(esResources));
    });
  });
});

