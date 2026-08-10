import React, { useState } from 'react';
import { CatalogProvider, useCatalog } from './context/CatalogContext';
import { TopNav } from './components/layout/TopNav';
import { SidebarDesktop } from './components/layout/SidebarDesktop';
import { GameGridContainer } from './components/catalog/GameGridContainer';
import { GameListView } from './components/catalog/GameListView';
import { GameDetailView } from './components/catalog/GameDetailView';
import { EditGameModal } from './components/modals/EditGameModal';
import { AddGameModal } from './components/modals/AddGameModal';
import { HotkeysHelpModal } from './components/modals/HotkeysHelpModal';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { GameGridSkeleton, GameListSkeleton } from './components/ui/Skeletons';
import type { GameItem } from './types/catalog';
import { Filter, X } from 'lucide-react';
import { BottomNavMobile } from './components/layout/BottomNavMobile';
import Aurora from './components/ui/Aurora';

const CatalogMain: React.FC = () => {
  const {
    filteredGames,
    searchQuery,
    setSearchQuery,
    selectedGenre,
    setSelectedGenre,
    selectedState,
    setSelectedState,
    faltaCaratulaOnly,
    setFaltaCaratulaOnly,
    viewMode,
    setViewMode,
    selectedGameForDetail,
    setSelectedGameForDetail,
    gameToEdit,
    setGameToEdit,
    isAddModalOpen,
    setIsAddModalOpen,
    metrics,
    genreCounts,
    isLoadingCloud,
    addGame,
    updateGame,
    deleteGame,
  } = useCatalog();

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [isHotkeysModalOpen, setIsHotkeysModalOpen] = useState(false);

  useKeyboardShortcuts({
    onToggleHotkeysModal: () => setIsHotkeysModalOpen((prev) => !prev),
    onFocusSearch: () => {
      window.dispatchEvent(new CustomEvent('focus-search'));
    },
  });

  const handleEditClick = (game: GameItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setGameToEdit(game);
  };

  const handleLogoClick = () => {
    setSelectedGameForDetail(null);
    setViewMode('grid');
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans relative overflow-hidden">
      {/* Background Aurora Effect */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-100">
        <Aurora
          colorStops={["#2e22e4", "#3836b3", "#06063e"]}
          blend={0.85}
          amplitude={1.0}
          speed={0.6}
        />
      </div>

      {/* Top Navbar */}
      <div className="relative z-50">
        <TopNav
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onOpenHotkeysModal={() => setIsHotkeysModalOpen(true)}
          onLogoClick={handleLogoClick}
          totalGames={metrics.total}
          selectedGenre={selectedGenre}
          onSelectGenre={(g) => {
            setSelectedGenre(g);
            if (selectedGameForDetail) setSelectedGameForDetail(null);
          }}
        />
      </div>

      {/* Main Container Layout */}
      <div className="flex flex-1 relative">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <SidebarDesktop
            selectedGenre={selectedGenre}
            onSelectGenre={(g) => {
              setSelectedGenre(g);
              if (selectedGameForDetail) setSelectedGameForDetail(null);
            }}
            selectedState={selectedState}
            onSelectState={(s) => {
              setSelectedState(s);
              if (selectedGameForDetail) setSelectedGameForDetail(null);
            }}
            faltaCaratulaOnly={faltaCaratulaOnly}
            onToggleFaltaCaratula={() => setFaltaCaratulaOnly((prev) => !prev)}
            metrics={metrics}
            genreCounts={genreCounts}
          />
        </div>

        {/* Mobile Filter Floating Popover Card (Game Status Filters) */}
        {isMobileFiltersOpen && (
          <>
            <div
              className="lg:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-xs"
              onClick={() => setIsMobileFiltersOpen(false)}
            />
            <div className="lg:hidden fixed bottom-20 left-4 right-20 max-w-xs mx-auto z-50 bg-[#001A38]/80 backdrop-blur-xl border-none rounded-2xl p-4 animate-slideUp text-slate-200 shadow-[0_10px_30px_rgba(0,0,0,0.6)]">
              <div className="flex items-center justify-between pb-3 mb-3 border-none">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Filter size={14} className="text-[#00E5FF]" /> Filtrar Catálogo Por Estado
                </span>
                <button
                  onClick={() => setIsMobileFiltersOpen(false)}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Status Filter Options */}
              <div className="space-y-1 mb-2">
                {[
                  { state: 'Todos', label: 'Todos los estados', dot: 'bg-cyan-400', count: metrics.total },
                  { state: 'Funciona', label: 'Funciona', dot: 'bg-emerald-400', count: metrics.funciona },
                  { state: 'No Funciona', label: 'No Funciona', dot: 'bg-rose-500', count: metrics.noFunciona },
                  { state: 'Sin Probar', label: 'Sin Probar', dot: 'bg-amber-400', count: metrics.sinProbar },
                ].map((item) => (
                  <button
                    key={item.state}
                    onClick={() => {
                      setSelectedState(item.state as any);
                      if (selectedGameForDetail) setSelectedGameForDetail(null);
                      setIsMobileFiltersOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-xl text-xs transition-colors border-none ${
                      selectedState === item.state && !faltaCaratulaOnly
                        ? 'bg-[#00E5FF]/10 text-[#00E5FF] font-bold'
                        : 'text-slate-300 hover:bg-white/5 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                      <span>{item.label}</span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">
                      {item.count}
                    </span>
                  </button>
                ))}
              </div>

              {/* Toggle for Falta Carátula */}
              <button
                onClick={() => {
                  setFaltaCaratulaOnly((prev) => !prev);
                  setIsMobileFiltersOpen(false);
                }}
                className={`w-full flex items-center justify-between p-3 rounded-xl text-xs transition-colors border-none ${
                  faltaCaratulaOnly
                    ? 'bg-amber-500/10 text-amber-300 font-bold'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <span>Solo Carátulas Faltantes</span>
                <span className="text-[11px] font-mono text-amber-400 font-bold">
                  {metrics.faltaCaratula}
                </span>
              </button>
            </div>
          </>
        )}

        {/* Main Catalog View Area */}
        <main className="flex-1 min-w-0 pb-20 lg:pb-12">
          {isLoadingCloud ? (
            viewMode === 'grid' ? (
              <GameGridSkeleton count={12} />
            ) : (
              <GameListSkeleton count={10} />
            )
          ) : viewMode === 'grid' ? (
            <GameGridContainer
              games={filteredGames}
              onSelectGame={setSelectedGameForDetail}
              onEditGame={handleEditClick}
            />
          ) : (
            <GameListView
              games={filteredGames}
              onSelectGame={setSelectedGameForDetail}
              onEditGame={handleEditClick}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation & Floating FAB Button */}
      <BottomNavMobile
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onToggleMobileFilters={() => setIsMobileFiltersOpen((prev) => !prev)}
        onOpenAddModal={() => setIsAddModalOpen(true)}
      />

      {/* Glassmorphic Overlay Projection for Game Detail View */}
      {selectedGameForDetail && (
        <div
          className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm overflow-y-auto p-4 md:p-8 flex justify-center items-start animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedGameForDetail(null);
            }
          }}
        >
          <GameDetailView
            game={selectedGameForDetail}
            onBack={() => setSelectedGameForDetail(null)}
            onEdit={(game) => setGameToEdit(game)}
            onDelete={(id) => {
              deleteGame(id);
              setSelectedGameForDetail(null);
            }}
          />
        </div>
      )}

      {/* Admin CRUD Modals */}
      <EditGameModal
        game={gameToEdit}
        isOpen={!!gameToEdit}
        onClose={() => setGameToEdit(null)}
        onSave={updateGame}
        onDelete={deleteGame}
      />

      <AddGameModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={addGame}
      />

      <HotkeysHelpModal
        isOpen={isHotkeysModalOpen}
        onClose={() => setIsHotkeysModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <CatalogProvider>
      <CatalogMain />
    </CatalogProvider>
  );
}
