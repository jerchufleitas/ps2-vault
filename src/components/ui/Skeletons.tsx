import React from 'react';
import { Skeleton } from './skeleton';

export const GameCardSkeleton: React.FC = () => {
  return (
    <div className="bg-[#0A101D]/70 backdrop-blur-md border border-white/5 rounded-2xl overflow-hidden shadow-xl flex flex-col h-full p-3 space-y-3">
      {/* Cover image placeholder */}
      <Skeleton className="aspect-[3/4] w-full rounded-xl" />

      {/* Details placeholder */}
      <div className="space-y-2 flex-1 flex flex-col justify-between pt-1">
        <div className="space-y-2">
          <Skeleton className="h-4 w-4/5 rounded-md" />
          <Skeleton className="h-3 w-1/2 rounded-md" />
        </div>

        {/* Badges / Status row */}
        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          <Skeleton className="h-4 w-16 rounded-full" />
          <Skeleton className="h-4 w-12 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export const GameRowSkeleton: React.FC = () => {
  return (
    <tr className="border-b border-white/5 bg-white/[0.01]">
      <td className="py-3 px-4">
        <Skeleton className="w-10 h-12 rounded-lg" />
      </td>
      <td className="py-3 px-4">
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-48 rounded-md" />
          <Skeleton className="h-3 w-24 rounded-md" />
        </div>
      </td>
      <td className="py-3 px-4">
        <Skeleton className="h-4 w-20 rounded-full" />
      </td>
      <td className="py-3 px-4">
        <Skeleton className="h-4 w-16 rounded-full" />
      </td>
      <td className="py-3 px-4">
        <Skeleton className="h-4 w-12 rounded-md" />
      </td>
      <td className="py-3 px-4 text-right">
        <Skeleton className="h-6 w-6 rounded-full ml-auto" />
      </td>
    </tr>
  );
};

export const GameGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 p-4 sm:p-6">
      {Array.from({ length: count }).map((_, i) => (
        <GameCardSkeleton key={i} />
      ))}
    </div>
  );
};

export const GameListSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <div className="p-4 sm:p-6 overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/10 text-xs font-bold uppercase text-slate-500 tracking-wider">
            <th className="py-3 px-4 w-16">Tapa</th>
            <th className="py-3 px-4">Título</th>
            <th className="py-3 px-4">Género</th>
            <th className="py-3 px-4">Estado</th>
            <th className="py-3 px-4">Idioma</th>
            <th className="py-3 px-4 text-right">Acción</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: count }).map((_, i) => (
            <GameRowSkeleton key={i} />
          ))}
        </tbody>
      </table>
    </div>
  );
};
