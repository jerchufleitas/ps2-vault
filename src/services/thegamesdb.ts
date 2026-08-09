import type { GenreType, RegionType } from '../types/catalog';

const API_KEY = import.meta.env.VITE_THEGAMESDB_API_KEY || '264cb03427179b76c8f91e0aa8fb2b37f2b41e6c2cbcca2f60b96d7365c24f80';
const BASE_URL = 'https://api.thegamesdb.net/v1.1';

export interface TheGamesDBResult {
  id: number;
  game_title: string;
  release_date?: string;
  overview?: string;
  coverUrl?: string;
  genre?: GenreType;
  serialCode?: string;
  region?: RegionType;
}

const GENRE_MAPPING: Record<string, GenreType> = {
  'action': 'Acción',
  'adventure': 'Aventura',
  'fighting': 'Lucha',
  'role-playing': 'Aventura',
  'rpg': 'Aventura',
  'racing': 'Carreras',
  'driving': 'Carreras',
  'sports': 'Deportes',
  'sport': 'Deportes',
  'soccer': 'Deportes',
  'football': 'Deportes',
  'basketball': 'Deportes',
  'baseball': 'Deportes',
  'tennis': 'Deportes',
  'strategy': 'Estrategia',
  'shooter': 'Shooter',
  'horror': 'Terror',
  'survival horror': 'Terror',
  'platform': 'Aventura',
  'simulation': 'Arcade',
  'music': 'Arcade',
  'rhythm': 'Arcade',
  'puzzle': 'Arcade',
  'party': 'Arcade',
};

function mapGenre(genreName: string, title: string = ''): GenreType {
  const lowerTitle = title.toLowerCase();
  
  // Title-based smart fallback for common PS2 titles
  if (/\b(fifa|pes|pro evolution|nba|nfl|wwe|smackdown|nhl|mlb|tennis|skate|tony hawk|tiger woods|madden|fifa street)\b/.test(lowerTitle)) {
    return 'Deportes';
  }
  if (/\b(need for speed|burnout|gran turismo|colin mcrae|nascar|f1|formula 1|midnight club|outrun|wrc)\b/.test(lowerTitle)) {
    return 'Carreras';
  }
  if (/\b(resident evil|silent hill|fatal frame|obscure|kuon|manhunt|haunting ground|clock tower|siren|cold fear|suffering)\b/.test(lowerTitle)) {
    return 'Terror';
  }
  if (/\b(tektken|street fighter|mortal kombat|soulcalibur|dragon ball|naruto|guilty gear|king of fighters|virtua fighter)\b/.test(lowerTitle)) {
    return 'Lucha';
  }

  const lowerGenre = genreName.toLowerCase();
  for (const [key, val] of Object.entries(GENRE_MAPPING)) {
    if (lowerGenre.includes(key)) return val;
  }
  return 'Acción';
}

function deriveSerialAndRegion(gameId: number, title: string): { serialCode: string; region: RegionType } {
  const lower = title.toLowerCase();
  let reg: RegionType = 'NTSC-U';
  if (lower.includes('(europe)') || lower.includes('(pal)')) {
    reg = 'PAL';
  } else if (lower.includes('(japan)') || lower.includes('(ntsc-j)')) {
    reg = 'NTSC-J';
  }

  const prefix = reg === 'PAL' ? 'SLES' : reg === 'NTSC-J' ? 'SLPM' : 'SLUS';
  const numStr = String(gameId).padStart(5, '0').slice(-5);
  return {
    serialCode: `${prefix}-${numStr}`,
    region: reg,
  };
}

const CACHE_KEY = 'ps2_vault_thegamesdb_cache';

function getPersistentCache(): Map<string, TheGamesDBResult[]> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return new Map(Object.entries(parsed));
    }
  } catch {
    // fallback
  }
  return new Map();
}

const searchCache = getPersistentCache();

function saveToCache(queryKey: string, results: TheGamesDBResult[]) {
  searchCache.set(queryKey, results);
  try {
    const obj = Object.fromEntries(searchCache.entries());
    localStorage.setItem(CACHE_KEY, JSON.stringify(obj));
  } catch {
    // ignore quota error
  }
}

export async function searchGamesTheGamesDB(query: string): Promise<TheGamesDBResult[]> {
  const cleanQuery = query ? query.trim().toLowerCase() : '';
  if (!cleanQuery || cleanQuery.length < 3) return [];

  if (searchCache.has(cleanQuery)) {
    return searchCache.get(cleanQuery)!;
  }

  // 1. Try Vercel Serverless Proxy Endpoint (/api/search-games)
  try {
    const proxyUrl = `/api/search-games?name=${encodeURIComponent(query)}`;
    const proxyRes = await fetch(proxyUrl);
    const contentType = proxyRes.headers.get('content-type') || '';
    if (proxyRes.ok && contentType.includes('application/json')) {
      const data = await proxyRes.json();
      if (data && Array.isArray(data.games) && data.games.length > 0) {
        const { games, genresData = {}, coversMap = {} } = data;
        const results: TheGamesDBResult[] = games.map((g: any) => {
          let mappedGenre: GenreType = mapGenre('', g.game_title);
          if (g.genres && Array.isArray(g.genres) && g.genres.length > 0) {
            const firstGenreId = g.genres[0];
            const genreName = genresData[firstGenreId]?.name || '';
            mappedGenre = mapGenre(genreName, g.game_title);
          }
          const { serialCode, region } = deriveSerialAndRegion(g.id, g.game_title);
          return {
            id: g.id,
            game_title: g.game_title,
            release_date: g.release_date,
            overview: g.overview || '',
            coverUrl: coversMap[g.id] || '/ps2-cover-placeholder.png',
            genre: mappedGenre,
            serialCode,
            region,
          };
        });
        saveToCache(cleanQuery, results);
        return results;
      }
    }
  } catch (proxyErr) {
    console.warn('Proxy fetch failed or running locally without Vercel API, falling back to direct request:', proxyErr);
  }

  // 2. Direct Fallback Request (for local dev using Vite proxy or direct production)
  try {
    const isLocalhost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    const apiEndpoint = isLocalhost ? '/api/thegamesdb' : BASE_URL;
    const url = `${apiEndpoint}/Games/ByGameName?apikey=${API_KEY}&name=${encodeURIComponent(query)}&filter%5Bplatform%5D=11&include=boxart&fields=overview%2Cgenres`;
    const res = await fetch(url);
    if (!res.ok) return [];

    const data = await res.json();
    if (!data || data.code !== 200 || !data.data || !data.data.games) {
      return [];
    }

    const gamesList = Array.isArray(data.data.games) ? data.data.games.slice(0, 8) : [];
    const genresData = data.include?.genres?.data || {};
    const baseUrl = data.include?.boxart?.base_url?.medium || data.include?.boxart?.base_url?.original || 'https://cdn.thegamesdb.net/images/medium/';
    const boxartsData = data.include?.boxart?.data || {};

    let coversMap: Record<number, string> = {};
    gamesList.forEach((g: any) => {
      const gBoxarts = boxartsData[g.id] || boxartsData[String(g.id)];
      if (Array.isArray(gBoxarts) && gBoxarts.length > 0) {
        const front = gBoxarts.find((b: any) => b.side === 'front') || gBoxarts[0];
        if (front && front.filename) {
          coversMap[g.id] = `${baseUrl}${front.filename}`;
        }
      }
    });

    const results: TheGamesDBResult[] = gamesList.map((g: any) => {
      let mappedGenre: GenreType = mapGenre('', g.game_title);
      if (g.genres && Array.isArray(g.genres) && g.genres.length > 0) {
        const firstGenreId = g.genres[0];
        const genreName = genresData[firstGenreId]?.name || '';
        mappedGenre = mapGenre(genreName, g.game_title);
      }

      const { serialCode, region } = deriveSerialAndRegion(g.id, g.game_title);

      return {
        id: g.id,
        game_title: g.game_title,
        release_date: g.release_date,
        overview: g.overview || '',
        coverUrl: coversMap[g.id] || '/ps2-cover-placeholder.png',
        genre: mappedGenre,
        serialCode,
        region,
      };
    });
    saveToCache(cleanQuery, results);
    return results;
  } catch (err) {
    console.error('Error searching TheGamesDB:', err);
    return [];
  }
}
