import type { GameItem } from '../types/catalog';

/**
 * Escape string for CSV format to avoid broken formatting with commas and quotes
 */
const escapeCSV = (value: string | number | boolean | null | undefined): string => {
  if (value === null || value === undefined) return '""';
  const stringValue = String(value);
  // Double quote any internal quotes and wrap in quotes if contains comma, newline, or double quote
  const escaped = stringValue.replace(/"/g, '""');
  return `"${escaped}"`;
};

/**
 * Triggers a file download in the browser
 */
const triggerDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Export catalog to formatted JSON file
 */
export const exportToJSON = (games: GameItem[], filename = 'ps2_vault_catalog.json') => {
  const jsonContent = JSON.stringify(games, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
  triggerDownload(blob, filename);
};

/**
 * Export catalog to Excel-compatible CSV file (with UTF-8 BOM for accents)
 */
export const exportToCSV = (games: GameItem[], filename = 'ps2_vault_catalog.csv') => {
  const headers = [
    'ID',
    'Código de Serie',
    'Título',
    'Género',
    'Estado',
    'Tipo de Caja',
    'Falta Carátula',
    'Región',
    'Idioma',
    'Copias',
    'Link ISO',
    'Link Carátula',
    'Fecha de Creación',
  ];

  const rows = games.map((game) => [
    escapeCSV(game.id),
    escapeCSV(game.codigoJuego || ''),
    escapeCSV(game.titulo),
    escapeCSV(game.genero),
    escapeCSV(game.estado),
    escapeCSV(game.tipoCaja),
    escapeCSV(game.faltaCaratula ? 'Sí' : 'No'),
    escapeCSV(game.region || 'NTSC-U'),
    escapeCSV(game.idioma || 'Español'),
    escapeCSV(game.copias ?? 1),
    escapeCSV(game.linkIso || ''),
    escapeCSV(game.linkCaratula || game.imagen || ''),
    escapeCSV(game.created_at || ''),
  ]);

  // Include UTF-8 BOM (\uFEFF) so Microsoft Excel opens Spanish characters (ó, í, ñ) properly
  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename);
};
