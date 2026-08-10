import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import type { GameItem, GenreType, FuncionamientoState, ViewMode, CatalogMetrics, SortOption } from '../types/catalog';
import { INITIAL_GAMES } from '../data/mockGames';
import { fetchGamesFromSupabase, saveGameToSupabase, deleteGameFromSupabase } from '../lib/supabase';

interface CatalogContextType {
  games: GameItem[];
  filteredGames: GameItem[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchHistory: string[];
  addSearchHistory: (term: string) => void;
  removeSearchHistoryItem: (term: string) => void;
  clearSearchHistory: () => void;
  selectedGenre: GenreType | 'Todos';
  setSelectedGenre: (g: GenreType | 'Todos') => void;
  selectedState: FuncionamientoState | 'Todos';
  setSelectedState: (s: FuncionamientoState | 'Todos') => void;
  faltaCaratulaOnly: boolean;
  setFaltaCaratulaOnly: (v: boolean | ((prev: boolean) => boolean)) => void;
  sortOption: SortOption;
  setSortOption: (s: SortOption) => void;
  viewMode: ViewMode;
  setViewMode: (v: ViewMode) => void;
  gridColumns: number;
  setGridColumns: (cols: number) => void;
  selectedGameForDetail: GameItem | null;
  setSelectedGameForDetail: (g: GameItem | null) => void;
  gameToEdit: GameItem | null;
  setGameToEdit: (g: GameItem | null) => void;
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
  metrics: CatalogMetrics;
  genreCounts: Record<string, number>;
  isLoadingCloud: boolean;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalPages: number;
  itemsPerPage: number;
  paginatedGames: GameItem[];
  isReadOnly: boolean;
  unlockAdmin: (passcode?: string) => boolean;
  lockAdmin: () => void;
  addGame: (game: Omit<GameItem, 'id'>) => void;
  updateGame: (id: string, updated: Partial<GameItem>) => void;
  deleteGame: (id: string) => void;
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [games, setGames] = useState<GameItem[]>(() => {
    const saved = localStorage.getItem('ps2_vault_games');
    return saved ? JSON.parse(saved) : INITIAL_GAMES;
  });
  const [isLoadingCloud, setIsLoadingCloud] = useState<boolean>(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ps2_vault_search_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const addSearchHistory = (term: string) => {
    const cleanTerm = term.trim();
    if (!cleanTerm) return;
    setSearchHistory((prev) => {
      const filtered = prev.filter((item) => item.toLowerCase() !== cleanTerm.toLowerCase());
      const updated = [cleanTerm, ...filtered].slice(0, 8);
      localStorage.setItem('ps2_vault_search_history', JSON.stringify(updated));
      return updated;
    });
  };

  const removeSearchHistoryItem = (term: string) => {
    setSearchHistory((prev) => {
      const updated = prev.filter((item) => item.toLowerCase() !== term.toLowerCase());
      localStorage.setItem('ps2_vault_search_history', JSON.stringify(updated));
      return updated;
    });
  };

  const clearSearchHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('ps2_vault_search_history');
  };
  const [selectedGenre, setSelectedGenre] = useState<GenreType | 'Todos'>('Todos');
  const [selectedState, setSelectedState] = useState<FuncionamientoState | 'Todos'>('Todos');
  const [faltaCaratulaOnly, setFaltaCaratulaOnly] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>(() => {
    try {
      const saved = localStorage.getItem('ps2_vault_sort_option');
      return (saved as SortOption) || 'recientes';
    } catch {
      return 'recientes';
    }
  });

  useEffect(() => {
    localStorage.setItem('ps2_vault_sort_option', sortOption);
  }, [sortOption]);

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [gridColumns, setGridColumns] = useState<number>(5);

  const [isReadOnly, setIsReadOnly] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      // Forced guest mode via URL
      if (params.get('guest') === 'true' || params.get('guest') === '1') {
        localStorage.removeItem('ps2_vault_admin_session');
        return true;
      }
      // Forced admin mode via URL
      if (
        params.get('admin') === 'true' ||
        params.get('admin') === '1' ||
        params.get('mode') === 'admin'
      ) {
        localStorage.setItem('ps2_vault_admin_session', 'true');
        return false;
      }
      // Check stored admin session
      const savedAdmin = localStorage.getItem('ps2_vault_admin_session');
      if (savedAdmin === 'true') {
        return false;
      }
    } catch {
      // Fallback to read-only
    }
    // DEFAULT IS READ-ONLY / GUEST MODE
    return true;
  });

  const unlockAdmin = (passcode?: string): boolean => {
    const validPin = (import.meta as any).env?.VITE_ADMIN_PIN || '3232';
    if (!passcode || passcode.trim().toLowerCase() === validPin.toLowerCase()) {
      setIsReadOnly(false);
      try {
        localStorage.setItem('ps2_vault_admin_session', 'true');
      } catch {}
      return true;
    }
    return false;
  };

  const lockAdmin = () => {
    setIsReadOnly(true);
    try {
      localStorage.removeItem('ps2_vault_admin_session');
    } catch {}
  };

  const [selectedGameForDetail, setSelectedGameForDetail] = useState<GameItem | null>(null);
  const [gameToEdit, setGameToEditState] = useState<GameItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpenState] = useState(false);

  const setGameToEdit = (game: GameItem | null) => {
    if (isReadOnly && game !== null) return;
    setGameToEditState(game);
  };

  const setIsAddModalOpen = (open: boolean) => {
    if (isReadOnly && open) return;
    setIsAddModalOpenState(open);
  };

  // Sync with Supabase on mount
  useEffect(() => {
    async function loadCloudData() {
      setIsLoadingCloud(true);
      try {
        const cloudGames = await fetchGamesFromSupabase();

        if (cloudGames && cloudGames.length > 0) {
          // Sync any new initial games to Supabase so cloud DB has them
          const cloudIds = new Set(cloudGames.map((g) => g.id));
          let hasNewGame = false;
          for (const initialGame of INITIAL_GAMES) {
            if (!cloudIds.has(initialGame.id)) {
              await saveGameToSupabase(initialGame);
              hasNewGame = true;
            }
          }

          const finalCloudGames = hasNewGame ? await fetchGamesFromSupabase() : cloudGames;
          // Merge cloud games with INITIAL_GAMES to ensure no game is ever missing
          const mergedMap = new Map<string, GameItem>();
          INITIAL_GAMES.forEach((g) => mergedMap.set(g.id, g));
          finalCloudGames.forEach((g) => mergedMap.set(g.id, g));

          const mergedList = Array.from(mergedMap.values());
          setGames(mergedList);
          localStorage.setItem('ps2_vault_games', JSON.stringify(mergedList));
        } else {
          // Initial seed to Supabase if DB is brand new
          for (const game of INITIAL_GAMES) {
            await saveGameToSupabase(game);
          }
          const freshGames = await fetchGamesFromSupabase();
          const gamesToSet = freshGames.length > 0 ? freshGames : INITIAL_GAMES;
          setGames(gamesToSet);
          localStorage.setItem('ps2_vault_games', JSON.stringify(gamesToSet));
        }
      } catch (err) {
        console.error('Error loading cloud data:', err);
      } finally {
        setIsLoadingCloud(false);
      }
    }
    loadCloudData();
  }, []);

  useEffect(() => {
    localStorage.setItem('ps2_vault_games', JSON.stringify(games));
  }, [games]);

  const metrics: CatalogMetrics = useMemo(() => {
    return {
      total: games.length,
      funciona: games.filter((g) => g.estado === 'Funciona').length,
      noFunciona: games.filter((g) => g.estado === 'No Funciona').length,
      sinProbar: games.filter((g) => g.estado === 'Sin Probar').length,
      faltaCaratula: games.filter((g) => g.faltaCaratula).length,
    };
  }, [games]);

  const genreCounts: Record<string, number> = useMemo(() => {
    const counts: Record<string, number> = {};
    games.forEach((g) => {
      if (g.genero) {
        counts[g.genero] = (counts[g.genero] || 0) + 1;
      }
    });
    return counts;
  }, [games]);

  const filteredGames = useMemo(() => {
    const list = games.filter((game) => {
      const query = searchQuery.toLowerCase().trim();
      const matchQuery =
        !query ||
        game.titulo.toLowerCase().includes(query) ||
        game.id.toLowerCase().includes(query);

      const matchGenre = selectedGenre === 'Todos' || game.genero === selectedGenre;
      const matchState = selectedState === 'Todos' || game.estado === selectedState;
      const matchCaratula = !faltaCaratulaOnly || game.faltaCaratula;

      return matchQuery && matchGenre && matchState && matchCaratula;
    });

    return [...list].sort((a, b) => {
      if (sortOption === 'recientes') {
        const timeA = (a as any).created_at ? new Date((a as any).created_at).getTime() : 0;
        const timeB = (b as any).created_at ? new Date((b as any).created_at).getTime() : 0;
        if (timeA !== timeB) return timeB - timeA;
        return games.indexOf(a) - games.indexOf(b);
      }
      if (sortOption === 'alfabetico_za') {
        return b.titulo.localeCompare(a.titulo);
      }
      // 'alfabetico_az'
      return a.titulo.localeCompare(b.titulo);
    });
  }, [games, searchQuery, selectedGenre, selectedState, faltaCaratulaOnly, sortOption]);

  const [currentPage, setCurrentPage] = useState<number>(1);

  // Reset pagination to page 1 whenever search, genre, state, cover filter, or sort option changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedGenre, selectedState, faltaCaratulaOnly, sortOption]);

  // Calculate itemsPerPage: 4 rows for grid view (cols * 4), or 15 for list view
  const itemsPerPage = useMemo(() => {
    if (viewMode === 'grid') {
      return gridColumns * 4;
    }
    return 15;
  }, [viewMode, gridColumns]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredGames.length / itemsPerPage));
  }, [filteredGames.length, itemsPerPage]);

  // Clamp current page if total pages decreases
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const paginatedGames = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredGames.slice(start, start + itemsPerPage);
  }, [filteredGames, currentPage, itemsPerPage]);

  const addGame = async (gameData: Omit<GameItem, 'id'>) => {
    if (isReadOnly) {
      console.warn('Operación bloqueada: El catálogo está en modo lectura (guest mode).');
      return;
    }
    const id = gameData.codigoJuego || `SLUS-${Math.floor(10000 + Math.random() * 90000)}`;
    const created_at = (gameData as any).created_at || new Date().toISOString();
    const newGame: GameItem = { ...gameData, id, created_at };
    
    setGames((prev) => [newGame, ...prev]);
    saveGameToSupabase(newGame).catch((err) => console.error('Error saving game to Supabase:', err));
  };

  const updateGame = async (id: string, updated: Partial<GameItem>) => {
    if (isReadOnly) {
      console.warn('Operación bloqueada: El catálogo está en modo lectura (guest mode).');
      return;
    }
    let updatedGame: GameItem | null = null;
    setGames((prev) => {
      return prev.map((g) => {
        if (g.id === id) {
          updatedGame = { ...g, ...updated };
          return updatedGame;
        }
        return g;
      });
    });

    if (selectedGameForDetail && selectedGameForDetail.id === id) {
      setSelectedGameForDetail((prev) => (prev ? { ...prev, ...updated } : null));
    }

    if (updatedGame) {
      if (updated.genero && selectedGenre !== 'Todos' && updated.genero !== selectedGenre) {
        setSelectedGenre(updated.genero);
      }
      if (updated.estado && selectedState !== 'Todos' && updated.estado !== selectedState) {
        setSelectedState(updated.estado);
      }
      saveGameToSupabase(updatedGame).catch((err) => console.error('Error saving game to Supabase:', err));
    }
  };

  const deleteGame = async (id: string) => {
    if (isReadOnly) {
      console.warn('Operación bloqueada: El catálogo está en modo lectura (guest mode).');
      return;
    }
    setGames((prev) => prev.filter((g) => g.id !== id));
    if (selectedGameForDetail?.id === id) setSelectedGameForDetail(null);
    if (gameToEdit?.id === id) setGameToEdit(null);
    deleteGameFromSupabase(id).catch((err) => console.error('Error deleting game from Supabase:', err));
  };

  return (
    <CatalogContext.Provider
      value={{
        games,
        filteredGames,
        searchQuery,
        setSearchQuery,
        searchHistory,
        addSearchHistory,
        removeSearchHistoryItem,
        clearSearchHistory,
        selectedGenre,
        setSelectedGenre,
        selectedState,
        setSelectedState,
        faltaCaratulaOnly,
        setFaltaCaratulaOnly,
        sortOption,
        setSortOption,
        viewMode,
        setViewMode,
        gridColumns,
        setGridColumns,
        selectedGameForDetail,
        setSelectedGameForDetail,
        gameToEdit,
        setGameToEdit,
        isAddModalOpen,
        setIsAddModalOpen,
        metrics,
        genreCounts,
        isLoadingCloud,
        currentPage,
        setCurrentPage,
        totalPages,
        itemsPerPage,
        paginatedGames,
        isReadOnly,
        unlockAdmin,
        lockAdmin,
        addGame,
        updateGame,
        deleteGame,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
};

export const useCatalog = () => {
  const context = useContext(CatalogContext);
  if (!context) throw new Error('useCatalog must be used within a CatalogProvider');
  return context;
};
