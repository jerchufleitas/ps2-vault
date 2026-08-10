import { useEffect } from 'react';
import { useCatalog } from '../context/CatalogContext';

interface UseKeyboardShortcutsProps {
  onToggleHotkeysModal: () => void;
  onFocusSearch: () => void;
}

export const useKeyboardShortcuts = ({
  onToggleHotkeysModal,
  onFocusSearch,
}: UseKeyboardShortcutsProps) => {
  const {
    viewMode,
    setViewMode,
    isReadOnly,
    setIsAddModalOpen,
    selectedGameForDetail,
    setSelectedGameForDetail,
    gameToEdit,
    setGameToEdit,
    isAddModalOpen,
  } = useCatalog();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore hotkeys when typing in form inputs, textareas or contentEditable elements
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);

      if (isInput) return;

      const key = e.key.toLowerCase();

      switch (key) {
        // B: Buscar / Focus Search
        case 'b':
          e.preventDefault();
          onFocusSearch();
          break;

        // H: Help / Abrir panel de ayuda
        case 'h':
          e.preventDefault();
          onToggleHotkeysModal();
          break;

        // V: Vista / Alternar entre Grilla y Lista
        case 'v':
          e.preventDefault();
          setViewMode(viewMode === 'grid' ? 'list' : 'grid');
          break;

        // A: Añadir juego (Admin)
        case 'a':
          if (!isReadOnly) {
            e.preventDefault();
            setIsAddModalOpen(true);
          }
          break;

        // Esc: Cerrar modales / detalle
        case 'escape':
          if (selectedGameForDetail) {
            setSelectedGameForDetail(null);
          } else if (gameToEdit) {
            setGameToEdit(null);
          } else if (isAddModalOpen) {
            setIsAddModalOpen(false);
          }
          break;

        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    viewMode,
    setViewMode,
    isReadOnly,
    setIsAddModalOpen,
    selectedGameForDetail,
    setSelectedGameForDetail,
    gameToEdit,
    setGameToEdit,
    isAddModalOpen,
    onToggleHotkeysModal,
    onFocusSearch,
  ]);
};
