/**
 * Shared Tailwind className constants.
 * Use these to avoid repeating long class strings across components.
 */

/** Botón icono ghost — base: tamaño, forma y transición */
const btnIconBase = 'w-8 h-8 flex items-center justify-center rounded-lg transition-colors';

/** Botón icono eliminar — rojo al hover */
export const btnIconDelete = `${btnIconBase} text-gray-400 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20`;

/** Botón icono editar — primario al hover */
export const btnIconEdit = `${btnIconBase} text-gray-400 dark:text-gray-600 hover:text-primary dark:hover:text-neon-cyan hover:bg-blue-50 dark:hover:bg-neon-cyan/10`;

/** Select nativo con chevron personalizado (usar junto a ChevronDownIcon absoluto) */
export const selectInput = 'w-full appearance-none px-3 py-2 pr-9 border border-gray-300 dark:border-white/20 rounded-md focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-neon-cyan bg-white dark:bg-dark-surface text-gray-900 dark:text-gray-100 transition-colors';

/** Superficie de card bento (fondo, borde, sombra, radio) */
export const cardSurface = 'bg-white dark:bg-dark-surface rounded-2xl border border-gray-200 dark:border-white/10 shadow-md dark:shadow-[0_4px_24px_rgba(0,0,0,0.25)] transition-colors';
