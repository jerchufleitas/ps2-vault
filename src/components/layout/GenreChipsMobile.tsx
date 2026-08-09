import React from 'react';
import { GENRES_OFICIALES } from '../../constants/catalog';
import type { GenreType } from '../../types/catalog';

interface GenreChipsMobileProps {
  selectedGenre: GenreType | 'Todos';
  onSelectGenre: (genre: GenreType | 'Todos') => void;
  genreCounts?: Record<string, number>;
  totalGames?: number;
}

export const GenreChipsMobile: React.FC<GenreChipsMobileProps> = ({
  selectedGenre,
  onSelectGenre,
  genreCounts = {},
  totalGames = 0,
}) => {
  return (
    <div className="lg:hidden relative z-40 w-full overflow-x-auto py-2.5 px-4 flex items-center gap-2 no-scrollbar bg-black/40 backdrop-blur-md border-b border-white/10 shadow-sm">
      <button
        onClick={() => onSelectGenre('Todos')}
        className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
          selectedGenre === 'Todos'
            ? 'bg-[#0070D1] text-white shadow-[0_0_12px_rgba(0,112,209,0.5)]'
            : 'bg-white/10 text-slate-200 hover:bg-white/20 hover:text-white border border-white/15'
        }`}
      >
        <span>Todos</span>
        <span className="text-[10px] font-mono opacity-80">{totalGames}</span>
      </button>

      {GENRES_OFICIALES.map((genre) => {
        const count = genreCounts[genre] || 0;
        return (
          <button
            key={genre}
            onClick={() => onSelectGenre(genre)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedGenre === genre
                ? 'bg-[#0070D1] text-white shadow-[0_0_12px_rgba(0,112,209,0.5)] font-semibold'
                : 'bg-white/10 text-slate-200 hover:bg-white/20 hover:text-white border border-white/15'
            }`}
          >
            <span>{genre}</span>
            <span className="text-[10px] font-mono opacity-80">{count}</span>
          </button>
        );
      })}
    </div>
  );
};
