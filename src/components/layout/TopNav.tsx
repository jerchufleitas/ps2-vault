import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  LayoutGrid,
  List,
  Plus,
  SlidersHorizontal,
  ArrowUpDown,
  Check,
  X,
  History,
  Clock,
  Download,
  FileSpreadsheet,
  FileCode,
  Eye,
  Share2,
  Lock,
  Unlock,
  Keyboard,
} from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import { exportToJSON, exportToCSV } from '../../utils/exportCatalog';
import { GENRES_OFICIALES } from '../../constants/catalog';
import type { SortOption, GenreType } from '../../types/catalog';

interface TopNavProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  onOpenAddModal: () => void;
  onOpenHotkeysModal?: () => void;
  onLogoClick?: () => void;
  totalGames?: number;
  selectedGenre?: GenreType | 'Todos';
  onSelectGenre?: (genre: GenreType | 'Todos') => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  searchQuery,
  onSearchChange,
  viewMode,
  onViewModeChange,
  onOpenAddModal,
  onOpenHotkeysModal,
  onLogoClick,
  selectedGenre = 'Todos',
  onSelectGenre,
}) => {
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    filteredGames,
    gridColumns,
    setGridColumns,
    sortOption,
    setSortOption,
    searchHistory,
    addSearchHistory,
    removeSearchHistoryItem,
    clearSearchHistory,
    genreCounts,
    metrics,
    isReadOnly,
    unlockAdmin,
    lockAdmin,
  } = useCatalog();

  const [copiedLink, setCopiedLink] = useState(false);
  const [showAdminPinModal, setShowAdminPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const handleShareGuestLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    url.searchParams.set('guest', 'true');
    navigator.clipboard.writeText(url.toString());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = unlockAdmin(pinInput);
    if (success) {
      setShowAdminPinModal(false);
      setPinInput('');
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  useEffect(() => {
    const handleFocusSearch = () => {
      setIsSearchExpanded(true);
      setTimeout(() => {
        const input = inputRef.current || (document.getElementById('desktop-search-input') as HTMLInputElement);
        if (input) {
          input.focus();
          input.select();
        }
      }, 100);
    };
    window.addEventListener('focus-search', handleFocusSearch);
    return () => window.removeEventListener('focus-search', handleFocusSearch);
  }, []);

  const handleSearchIconClick = () => {
    setIsSearchExpanded(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  const handleCloseSearch = () => {
    onSearchChange('');
    setIsSearchExpanded(false);
    setIsSearchFocused(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      addSearchHistory(searchQuery.trim());
      setIsSearchFocused(false);
    }
  };

  const sortLabels: Record<SortOption, string> = {
    recientes: 'Agregados Recientemente',
    alfabetico_az: 'Nombre (A-Z)',
    alfabetico_za: 'Nombre (Z-A)',
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-transparent relative flex items-center min-h-[48px] py-1 border-none">
      {/* Mobile Header: Logo on the Left + Scrolling Genre Chips with Mask Fade */}
      <div className="lg:hidden w-full flex items-center pl-3 py-1 relative">
        {/* Logo Aligned Left (Clean PNG without background box or frame) */}
        <div className="z-10 flex-shrink-0 flex items-center pr-2">
          <img
            src="/logo4ps2.png"
            alt="PS2 Vault Logo"
            onClick={onLogoClick}
            className="h-8 w-auto object-contain cursor-pointer transition-transform active:scale-95 drop-shadow-md"
          />
        </div>

        {/* Horizontal Genre Chips Layer (Transparent background over Aurora with invisible dissolve mask) */}
        <div
          className="flex-1 overflow-x-auto flex items-center gap-2 pr-3 no-scrollbar scroll-smooth z-0"
          style={{
            WebkitMaskImage: 'linear-gradient(to right, transparent 0px, transparent 4px, black 24px, black 100%)',
            maskImage: 'linear-gradient(to right, transparent 0px, transparent 4px, black 24px, black 100%)',
          }}
        >
          <button
            onClick={() => onSelectGenre?.('Todos')}
            className={`px-2 py-1 text-xs whitespace-nowrap transition-all cursor-pointer flex-shrink-0 flex items-center gap-1.5 ${
              selectedGenre === 'Todos'
                ? 'text-[#00E5FF] font-bold drop-shadow-[0_0_8px_rgba(0,229,255,0.8)]'
                : 'text-slate-300 font-medium hover:text-white'
            }`}
          >
            <span>Todos</span>
            <span
              className={`text-[10px] font-mono px-1 py-0.2 rounded ${
                selectedGenre === 'Todos'
                  ? 'bg-[#00E5FF]/25 text-[#00E5FF] font-bold'
                  : 'bg-white/10 text-slate-400'
              }`}
            >
              {metrics.total}
            </span>
          </button>

          {GENRES_OFICIALES.map((genre) => {
            const count = genreCounts[genre] || 0;
            const isSelected = selectedGenre === genre;
            return (
              <button
                key={genre}
                onClick={() => onSelectGenre?.(genre)}
                className={`px-2 py-1 text-xs whitespace-nowrap transition-all cursor-pointer flex-shrink-0 flex items-center gap-1.5 ${
                  isSelected
                    ? 'text-[#00E5FF] font-bold drop-shadow-[0_0_8px_rgba(0,229,255,0.8)]'
                    : 'text-slate-300 font-medium hover:text-white'
                }`}
              >
                <span>{genre}</span>
                <span
                  className={`text-[10px] font-mono px-1 py-0.2 rounded ${
                    isSelected
                      ? 'bg-[#00E5FF]/25 text-[#00E5FF] font-bold'
                      : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Brand Identity & Controls (Desktop Only) */}
      <div className="hidden lg:flex w-full items-center justify-between gap-3 px-4 py-2">
        {/* Brand Identity: Left-aligned with Sidebar content on Desktop */}
        <div className="w-60 flex-shrink-0 flex items-center justify-start pl-3">
          <img
            src="/logo4ps2.png"
            alt="PS2 Vault Logo"
            onClick={onLogoClick}
            className="h-10 md:h-11 w-auto object-contain cursor-pointer transition-transform hover:scale-105 active:scale-95"
          />
        </div>

        {/* Controls & Search (Desktop Only) */}
        <div className="flex items-center gap-2.5 ml-auto">
        {/* Cover Size Slider (Grid View Only - Positioned to the LEFT of Search) */}
        {viewMode === 'grid' && (
          <div className="hidden sm:flex items-center gap-2 h-8 bg-white/5 border-none px-2 rounded-xl text-slate-300 select-none backdrop-blur-sm">
            <SlidersHorizontal size={12} className="text-[#00E5FF]" />
            <input
              type="range"
              min={3}
              max={7}
              step={1}
              value={gridColumns}
              onChange={(e) => setGridColumns(Number(e.target.value))}
              className="w-16 sm:w-20 md:w-24 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00E5FF]"
              title={`Columnas: ${gridColumns}`}
            />
            <span className="text-[11px] font-mono text-[#00E5FF] w-4 text-center">
              {gridColumns}x
            </span>
          </div>
        )}

        {/* Collapsible Search Input with Search History Dropdown */}
        {isSearchExpanded || searchQuery ? (
          <div className="relative flex items-center h-8 transition-all duration-300 w-44 sm:w-60 md:w-72">
            <Search className="absolute left-3 w-3.5 h-3.5 text-[#00E5FF] z-10" />
            <input
              id="desktop-search-input"
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => {
                setTimeout(() => {
                  setIsSearchFocused(false);
                  if (!searchQuery.trim()) {
                    setIsSearchExpanded(false);
                  }
                }, 200);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Buscar juegos..."
              className="w-full h-full bg-white/5 border-none rounded-xl pl-9 pr-8 text-xs text-white placeholder-slate-400 focus:outline-none transition-all animate-fadeIn backdrop-blur-sm"
            />
            <button
              onClick={handleCloseSearch}
              className="absolute right-2.5 p-1 text-slate-400 hover:text-white transition-colors z-10"
              title="Cerrar búsqueda"
            >
              <X size={13} />
            </button>

            {/* History Dropdown Menu */}
            {isSearchFocused && searchHistory.length > 0 && (
              <div className="absolute top-10 left-0 right-0 bg-[#0B101B]/95 backdrop-blur-xl border-none rounded-xl shadow-2xl overflow-hidden z-50 animate-fadeIn p-2 text-xs">
                <div className="flex items-center justify-between px-2 py-1.5 border-b border-white/10 mb-1">
                  <div className="flex items-center gap-1.5 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <History size={12} className="text-[#00E5FF]" />
                    <span>Búsquedas recientes</span>
                  </div>
                  <button
                    onMouseDown={(e) => {
                      e.preventDefault();
                      clearSearchHistory();
                    }}
                    className="text-[10px] text-slate-500 hover:text-red-400 transition-colors uppercase font-bold"
                  >
                    Limpiar
                  </button>
                </div>

                <div className="max-h-48 overflow-y-auto space-y-0.5">
                  {searchHistory.map((item) => (
                    <div
                      key={item}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onSearchChange(item);
                        addSearchHistory(item);
                        setIsSearchFocused(false);
                      }}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-white/10 cursor-pointer group transition-colors"
                    >
                      <div className="flex items-center gap-2 text-slate-300 group-hover:text-white font-medium truncate">
                        <Clock size={12} className="text-slate-500 flex-shrink-0" />
                        <span className="truncate">{item}</span>
                      </div>
                      <button
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          removeSearchHistoryItem(item);
                        }}
                        className="p-1 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Eliminar de historial"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={handleSearchIconClick}
            className="w-8 h-8 rounded-xl bg-white/5 border-none text-slate-300 hover:text-white transition-all flex items-center justify-center cursor-pointer flex-shrink-0 backdrop-blur-sm"
            title="Buscar juegos"
          >
            <Search size={15} />
          </button>
        )}

        {/* Sort Order Dropdown (Simple Icon Button) */}
        <div className="relative flex-shrink-0">
          <button
            onClick={() => setIsSortMenuOpen((prev) => !prev)}
            className={`w-8 h-8 rounded-xl bg-white/5 border-none transition-all flex items-center justify-center cursor-pointer select-none backdrop-blur-sm ${
              isSortMenuOpen || sortOption !== 'recientes'
                ? 'text-cyan-400 bg-white/10'
                : 'text-slate-300 hover:text-white'
            }`}
            title={`Ordenar catálogo (${sortLabels[sortOption]})`}
          >
            <ArrowUpDown size={15} className={sortOption !== 'recientes' ? 'text-[#00E5FF]' : ''} />
          </button>

          {isSortMenuOpen && (
            <>
              {/* Backdrop to close menu */}
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsSortMenuOpen(false)}
              />
              <div className="absolute right-0 top-10 w-52 bg-[#0B101B]/95 backdrop-blur-xl border-none rounded-xl shadow-2xl p-1.5 z-[100] animate-fadeIn text-xs">
                <div className="px-2 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Ordenar Catálogo Por
                </div>
                {(['recientes', 'alfabetico_az', 'alfabetico_za'] as SortOption[]).map((option) => (
                  <button
                    key={option}
                    onClick={() => {
                      setSortOption(option);
                      setIsSortMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                      sortOption === option
                        ? 'bg-[#00E5FF]/10 text-cyan-400 font-bold'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white font-medium'
                    }`}
                  >
                    <span>{sortLabels[option]}</span>
                    {sortOption === option && <Check size={14} className="text-[#00E5FF]" />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* View Switcher Toggle (Desktop Only) */}
        <div className="hidden lg:flex h-8 items-center bg-white/5 p-1 rounded-xl border-none gap-1 flex-shrink-0 backdrop-blur-sm">
          <button
            onClick={() => onViewModeChange('grid')}
            className={`w-6 h-6 flex items-center justify-center rounded-lg transition-colors ${
              viewMode === 'grid'
                ? 'bg-white/20 text-white shadow-sm font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Vista Grilla"
          >
            <LayoutGrid size={14} />
          </button>
          <button
            onClick={() => onViewModeChange('list')}
            className={`w-6 h-6 flex items-center justify-center rounded-lg transition-colors ${
              viewMode === 'list'
                ? 'bg-white/20 text-white shadow-sm font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Vista Lista"
          >
            <List size={14} />
          </button>
        </div>

        {/* Export Catalog Dropdown (Desktop Only) - Circular Icon-Only Button */}
        <div className="relative flex-shrink-0 hidden lg:block">
          <button
            onClick={() => setIsExportMenuOpen((prev) => !prev)}
            className={`w-8 h-8 rounded-full bg-white/5 border-none text-slate-300 hover:text-white transition-all flex items-center justify-center cursor-pointer select-none backdrop-blur-sm ${
              isExportMenuOpen ? 'bg-white/10 text-[#00E5FF]' : ''
            }`}
            title="Exportar Catálogo"
          >
            <Download size={15} className="text-[#00E5FF]" />
          </button>

          {isExportMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsExportMenuOpen(false)}
              />
              <div className="absolute right-0 top-10 w-48 bg-[#0B101B]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl p-1.5 z-[100] animate-fadeIn text-xs">
                <div className="px-2 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Exportar Catálogo
                </div>
                <button
                  onClick={() => {
                    exportToJSON(filteredGames);
                    setIsExportMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer text-left font-medium"
                >
                  <FileCode size={14} className="text-[#00E5FF]" />
                  <span>Exportar como JSON</span>
                </button>
                <button
                  onClick={() => {
                    exportToCSV(filteredGames);
                    setIsExportMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer text-left font-medium"
                >
                  <FileSpreadsheet size={14} className="text-[#00E676]" />
                  <span>Exportar como CSV</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Keyboard Hotkeys Help Trigger Button */}
        {onOpenHotkeysModal && (
          <button
            onClick={onOpenHotkeysModal}
            className="hidden lg:flex w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border-none text-slate-300 hover:text-[#00E5FF] transition-all items-center justify-center cursor-pointer select-none backdrop-blur-sm"
            title="Atajos de teclado (?)"
          >
            <Keyboard size={15} />
          </button>
        )}

        {/* Admin Controls / Modo Lectura Badge (Desktop) */}
        {isReadOnly ? (
          <div className="hidden lg:flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setShowAdminPinModal(true)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00E5FF]/10 text-[#00E5FF] hover:bg-[#00E5FF]/20 text-xs font-bold border border-[#00E5FF]/25 backdrop-blur-sm select-none transition-all cursor-pointer"
              title="Haz clic para desbloquear el Modo Administrador"
            >
              <Eye size={13} />
              <span>Modo Lectura</span>
              <Lock size={12} className="ml-0.5 text-[#00E5FF]/70" />
            </button>
            <button
              onClick={handleShareGuestLink}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border-none text-slate-300 hover:text-white transition-all flex items-center justify-center cursor-pointer backdrop-blur-sm relative"
              title="Copiar enlace en modo lectura para compartir"
            >
              <Share2 size={14} className={copiedLink ? 'text-[#00E676]' : ''} />
              {copiedLink && (
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-[#00E676] text-black text-[10px] font-bold px-2 py-0.5 rounded shadow-lg whitespace-nowrap animate-fadeIn">
                  ¡Copiado!
                </span>
              )}
            </button>
          </div>
        ) : (
          <div className="hidden lg:flex items-center gap-2 flex-shrink-0">
            <button
              onClick={lockAdmin}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 text-xs font-bold border border-amber-500/30 backdrop-blur-sm select-none transition-all cursor-pointer"
              title="Bloquear y volver a Modo Lectura"
            >
              <Unlock size={13} />
              <span>Modo Admin</span>
            </button>

            <button
              onClick={onOpenAddModal}
              className="flex items-center justify-center w-8 h-8 rounded-full bg-[#0070D1] hover:bg-[#0082EE] text-white border-none transition-all hover:scale-105 active:scale-95 cursor-pointer flex-shrink-0 shadow-[0_0_15px_rgba(0,112,209,0.4)]"
              title="Añadir Juego"
            >
              <Plus size={16} className="stroke-[2.5]" />
            </button>
          </div>
        )}
      </div>

      {/* Glassmorphic Admin PIN Unlock Modal */}
      {showAdminPinModal && (
        <div
          className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setShowAdminPinModal(false)}
        >
          <div
            className="w-full max-w-sm bg-[#0A101D] border border-cyan-500/30 rounded-2xl p-6 shadow-[0_0_50px_rgba(0,229,255,0.15)] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2 text-[#00E5FF]">
                <Lock size={18} />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                  Acceso Administrador
                </h3>
              </div>
              <button
                onClick={() => setShowAdminPinModal(false)}
                className="text-slate-400 hover:text-white p-1 border-none bg-transparent"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Ingresá la clave de administrador para desbloquear las acciones de agregar, editar y eliminar juegos.
            </p>

            <form onSubmit={handleUnlockSubmit} className="space-y-3">
              <div>
                <input
                  type="password"
                  placeholder="Clave de administración"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError(false);
                  }}
                  autoFocus
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF] transition-colors"
                />
                {pinError && (
                  <span className="block text-[11px] text-rose-400 font-medium mt-1">
                    Clave incorrecta. Intentalo de nuevo.
                  </span>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdminPinModal(false)}
                  className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-colors cursor-pointer border-none"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl text-xs font-bold text-black bg-[#00E5FF] hover:bg-[#33ECFF] transition-colors cursor-pointer border-none shadow-[0_0_15px_rgba(0,229,255,0.4)]"
                >
                  Desbloquear
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  </header>
  );
};
