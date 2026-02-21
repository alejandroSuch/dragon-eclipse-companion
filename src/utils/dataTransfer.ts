import type { GameState } from '@/types';

const EXPORT_VERSION = 1;
const APP_ID = 'dragon-eclipse-companion';

export interface ExportEnvelope {
  version: number;
  app: string;
  exportedAt: string;
  state: GameState;
}

export function exportGameData(state: GameState): void {
  const envelope: ExportEnvelope = {
    version: EXPORT_VERSION,
    app: APP_ID,
    exportedAt: new Date().toISOString(),
    state,
  };

  const json = JSON.stringify(envelope, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const date = new Date().toISOString().split('T')[0];
  const a = document.createElement('a');
  a.href = url;
  a.download = `dragon-eclipse-${date}.json`;
  a.click();

  URL.revokeObjectURL(url);
}

export function parseImportFile(file: File): Promise<GameState> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string) as ExportEnvelope;

        if (parsed.app !== APP_ID) {
          reject(new Error('invalid_app'));
          return;
        }
        if (parsed.version !== EXPORT_VERSION) {
          reject(new Error('invalid_version'));
          return;
        }
        if (!parsed.state || typeof parsed.state !== 'object') {
          reject(new Error('invalid_state'));
          return;
        }

        // Basic structural check
        const required = ['meta', 'exploration', 'mystlings', 'battle', 'resources', 'history', 'inventory'];
        const missing = required.filter((k) => !(k in parsed.state));
        if (missing.length > 0) {
          reject(new Error('invalid_state'));
          return;
        }

        resolve(parsed.state);
      } catch {
        reject(new Error('invalid_json'));
      }
    };

    reader.onerror = () => reject(new Error('read_error'));
    reader.readAsText(file);
  });
}
