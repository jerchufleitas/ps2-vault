import React from 'react';
import { Modal } from '../ui/Modal';
import { Keyboard, Command, CornerDownLeft } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';

interface HotkeysHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HotkeysHelpModal: React.FC<HotkeysHelpModalProps> = ({ isOpen, onClose }) => {
  const { isReadOnly } = useCatalog();

  const shortcuts = [
    { key: 'B', description: 'Buscar juegos en el catálogo' },
    { key: 'V', description: 'Alternar entre Vista Grilla y Lista' },
    { key: 'H', description: 'Abrir / cerrar este panel de ayuda' },
    { key: 'Esc', description: 'Cerrar vistas de detalle o modales' },
  ];

  if (!isReadOnly) {
    shortcuts.push({ key: 'A', description: 'Añadir nuevo juego (Modo Admin)' });
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="md" title="Atajos de Teclado">
      <div className="space-y-4 text-slate-200">
        <div className="flex items-center gap-2 text-xs text-[#00E5FF] bg-[#00E5FF]/10 p-3 rounded-xl border border-[#00E5FF]/20">
          <Keyboard size={16} className="flex-shrink-0" />
          <span>Navegá velozmente por todo el catálogo usando las teclas rápidas de tu teclado.</span>
        </div>

        <div className="grid grid-cols-1 gap-2 pt-1">
          {shortcuts.map((sc, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] transition-colors border border-white/5"
            >
              <span className="text-xs font-medium text-slate-300">{sc.description}</span>
              <kbd className="px-2.5 py-1 rounded-lg bg-black/60 border border-white/20 text-[#00E5FF] font-mono text-xs font-bold shadow-inner">
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="pt-2 text-center">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer border-none"
          >
            Entendido
          </button>
        </div>
      </div>
    </Modal>
  );
};
