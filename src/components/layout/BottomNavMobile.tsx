import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  LayoutGrid,
  List,
  Filter,
  Plus,
  X,
  ArrowUpDown,
  Check,
  FileCode,
  FileSpreadsheet,
} from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import { exportToJSON, exportToCSV } from '../../utils/exportCatalog';
import type { SortOption } from '../../types/catalog';

interface BottomNavMobileProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  onToggleMobileFilters: () => void;
  onOpenAddModal: () => void;
}

export const BottomNavMobile: React.FC<BottomNavMobileProps> = ({
  searchQuery,
  onSearchChange,
  viewMode,
  onViewModeChange,
  onToggleMobileFilters,
  onOpenAddModal,
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { sortOption, setSortOption, filteredGames, isReadOnly } = useCatalog();

  useEffect(() => {
    const handleFocusSearch = () => {
      setIsSearchOpen(true);
      setTimeout(() => {
        const input = inputRef.current || (document.getElementById('mobile-search-input') as HTMLInputElement);
        if (input) {
          input.focus();
          input.select();
        }
      }, 100);
    };
    window.addEventListener('focus-search', handleFocusSearch);
    return () => window.removeEventListener('focus-search', handleFocusSearch);
  }, []);

  const sortLabels: Record<SortOption, string> = {
    recientes: 'Agregados Recientemente',
    alfabetico_az: 'Nombre (A - Z)',
    alfabetico_za: 'Nombre (Z - A)',
  };

  const handleOpenSearch = () => {
    setIsSortOpen(false);
    setIsSearchOpen(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  const handleCloseSearch = () => {
    onSearchChange('');
    setIsSearchOpen(false);
  };

  return (
    <>
      {/* Sort Options Bottom Sheet / Popover overlay */}
      {isSortOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-xs"
            onClick={() => setIsSortOpen(false)}
          />
          <div className="lg:hidden fixed bottom-20 left-4 right-20 max-w-xs mx-auto z-50 bg-[#001A38]/80 backdrop-blur-xl border-none rounded-2xl p-4 animate-slideUp text-slate-200 shadow-[0_10px_30px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between pb-3 mb-3 border-none">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <ArrowUpDown size={14} className="text-[#00E5FF]" /> Ordenar Catálogo Por
              </span>
              <button
                onClick={() => setIsSortOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            <div className="space-y-1">
              {(['recientes', 'alfabetico_az', 'alfabetico_za'] as SortOption[]).map((option) => (
                <button
                  key={option}
                  onClick={() => {
                    setSortOption(option);
                    setIsSortOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-xs transition-colors ${
                    sortOption === option
                      ? 'bg-[#00E5FF]/10 text-[#00E5FF] font-bold'
                      : 'text-slate-300 hover:bg-white/5 font-medium'
                  }`}
                >
                  <span>{sortLabels[option]}</span>
                  {sortOption === option && <Check size={16} className="text-[#00E5FF]" />}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Expandable Search Input Bar overlay when active + Export options */}
      {isSearchOpen && (
        <div className="lg:hidden fixed bottom-20 left-4 right-20 max-w-xs mx-auto z-40 bg-[#001A38]/90 backdrop-blur-xl border border-white/10 p-3 rounded-2xl flex flex-col gap-2.5 animate-fadeIn shadow-[0_10px_30px_rgba(0,0,0,0.6)] text-slate-200">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 flex items-center">
              <Search className="absolute left-3 w-4 h-4 text-[#00E5FF]" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar juegos..."
                className="w-full h-9 bg-white/5 border-none rounded-xl pl-9 pr-8 text-xs text-white placeholder-slate-400 focus:outline-none transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 p-1 text-slate-400 hover:text-white"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              onClick={handleCloseSearch}
              className="px-2 py-1 text-xs font-semibold text-slate-300 hover:text-white"
            >
              Cerrar
            </button>
          </div>

          {/* Integrated Export Options */}
          <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Exportar:
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => exportToJSON(filteredGames)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-[#00E5FF]/15 text-slate-200 hover:text-[#00E5FF] transition-all text-xs font-semibold cursor-pointer active:scale-95"
                title="Exportar como JSON"
              >
                <FileCode size={13} className="text-[#00E5FF]" />
                <span>JSON</span>
              </button>
              <button
                onClick={() => exportToCSV(filteredGames)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-[#00E676]/15 text-slate-200 hover:text-[#00E676] transition-all text-xs font-semibold cursor-pointer active:scale-95"
                title="Exportar como CSV"
              >
                <FileSpreadsheet size={13} className="text-[#00E676]" />
                <span>CSV</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Right-Aligned Vertical Mobile Action Dock (Vertical Nav Pill directly above FAB "+") */}
      <div className="lg:hidden fixed bottom-4 right-[6%] z-40 flex flex-col items-center gap-3 select-none">
        {/* Vertical Floating Pill Navigation Bar */}
        <nav className="w-[42px] bg-[#001A38]/60 backdrop-blur-xl border-none rounded-full flex flex-col items-center justify-center gap-3.5 py-3.5 text-slate-300 shadow-[0_8px_25px_rgba(0,0,0,0.5)]">
          {/* 1. Ordenar */}
          <button
            onClick={() => {
              setIsSearchOpen(false);
              setIsSortOpen((prev) => !prev);
            }}
            className="p-1 text-slate-300 hover:text-white active:scale-95 transition-all cursor-pointer"
            title="Ordenar Catálogo"
            aria-label="Ordenar Catálogo"
          >
            <ArrowUpDown size={19} />
          </button>

          {/* 2. Filtros */}
          <button
            onClick={() => {
              setIsSortOpen(false);
              setIsSearchOpen(false);
              onToggleMobileFilters();
            }}
            className="p-1 text-slate-300 hover:text-white active:scale-95 transition-all cursor-pointer"
            title="Filtros de Estado"
            aria-label="Filtrar Catálogo"
          >
            <Filter size={19} />
          </button>

          {/* 3. Buscar */}
          <button
            onClick={isSearchOpen ? handleCloseSearch : handleOpenSearch}
            className="p-1 text-slate-300 hover:text-white active:scale-95 transition-all cursor-pointer"
            title="Buscar Juegos"
            aria-label="Buscar Juegos"
          >
            <Search size={19} />
          </button>

          {/* 4. Vista */}
          <button
            onClick={() => onViewModeChange(viewMode === 'grid' ? 'list' : 'grid')}
            className="p-1 text-slate-300 hover:text-white active:scale-95 transition-all cursor-pointer"
            title={viewMode === 'grid' ? 'Cambiar a Vista Lista' : 'Cambiar a Vista Grilla'}
            aria-label="Cambiar Modo de Vista"
          >
            {viewMode === 'grid' ? <List size={19} /> : <LayoutGrid size={19} />}
          </button>
        </nav>

        {/* Floating Action Button (FAB) "+" (Admin Only) */}
        {!isReadOnly && (
          <button
            onClick={onOpenAddModal}
            className="w-[53px] h-[53px] rounded-full bg-[#0070D1] hover:bg-[#0082EE] text-white border-none shadow-[0_5px_20px_rgba(0,0,0,0.4)] active:scale-95 transition-all flex items-center justify-center cursor-pointer"
            title="Añadir Juego"
            aria-label="Añadir Nuevo Juego"
          >
            <Plus size={26} className="stroke-[2.5]" />
          </button>
        )}
      </div>
    </>
  );
};
