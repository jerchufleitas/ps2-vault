import React from 'react';
import { GENRES_OFICIALES } from '../../constants/catalog';
import type { GenreType } from '../../types/catalog';

interface GenreChipsMobileProps {
  selectedGenre: GenreType | 'Todos';
  onSelectGenre: (genre: GenreType | 'Todos') => void;
}

export const GenreChipsMobile: React.FC<GenreChipsMobileProps> = ({
  selectedGenre,
  onSelectGenre,
}) => {
  return (
    <div className="lg:hidden relative z-40 w-full overflow-x-auto py-2.5 px-4 flex items-center gap-2 no-scrollbar bg-black/40 backdrop-blur-md border-b border-white/10 shadow-sm">
      <button
        onClick={() => onSelectGenre('Todos')}
        className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
          selectedGenre === 'Todos'
            ? 'bg-[#0070D1] text-white shadow-[0_0_12px_rgba(0,112,209,0.5)]'
            : 'bg-white/10 text-slate-200 hover:bg-white/20 hover:text-white border border-white/15'
        }`}
      >
        Todos
      </button>

      {GENRES_OFICIALES.map((genre) => (
        <button
          key={genre}
          onClick={() => onSelectGenre(genre)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
            selectedGenre === genre
              ? 'bg-[#0070D1] text-white shadow-[0_0_12px_rgba(0,112,209,0.5)] font-semibold'
              : 'bg-white/10 text-slate-200 hover:bg-white/20 hover:text-white border border-white/15'
          }`}
        >
          {genre}
        </button>
      ))}
    </div>
  );
};
