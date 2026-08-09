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
  'platform': 'Plataformas',
  'platformer': 'Plataformas',
  'beat \'em up': "Beat 'em up",
  'beat em up': "Beat 'em up",
  'hack and slash': "Beat 'em up",
  'fighting': 'Lucha',
  'brawler': 'Lucha',
  'martial arts': 'Lucha',
  'first-person shooter': 'Shooter',
  'third-person shooter': 'Shooter',
  'tactical shooter': 'Shooter',
  'shooter': 'Shooter',
  'fps': 'Shooter',
  'racing': 'Carreras',
  'driving': 'Carreras',
  'motocross': 'Carreras',
  'sports': 'Deportes',
  'sport': 'Deportes',
  'soccer': 'Deportes',
  'football': 'Deportes',
  'basketball': 'Deportes',
  'baseball': 'Deportes',
  'tennis': 'Deportes',
  'skateboarding': 'Deportes',
  'golf': 'Deportes',
  'boxing': 'Deportes',
  'wrestling': 'Deportes',
  'horror': 'Terror',
  'survival horror': 'Terror',
  'disney': 'Disney',
  'movie': 'Películas',
  'film': 'Películas',
  'cinematic': 'Películas',
  'kids': 'Infantiles',
  'children': 'Infantiles',
  'family': 'Infantiles',
  'flight': 'Aviones',
  'aviation': 'Aviones',
  'air': 'Aviones',
  'strategy': 'Estrategia',
  'tactics': 'Estrategia',
  'turn-based': 'Estrategia',
  'arcade': 'Arcade',
  'music': 'Arcade',
  'rhythm': 'Arcade',
  'puzzle': 'Arcade',
  'party': 'Arcade',
  'simulation': 'Arcade',
  'role-playing': 'Aventura',
  'rpg': 'Aventura',
  'adventure': 'Aventura',
  'action': 'Acción',
};

export function mapGenre(genreName: string, title: string = ''): GenreType {
  const lowerTitle = title.toLowerCase();

  // Title-based smart fallback for common PS2 titles
  if (/\b(crash|spyro|ratchet|jak|sly|rayman|sonic|klonoa|ape escape|tak|spongebob|bob esponja|ty the tasmanian|pac-man|pacman|pitfall|psychonauts)\b/.test(lowerTitle)) {
    return 'Plataformas';
  }
  if (/\b(god of war|devil may cry|god hand|urban reign|the warriors|dynasty warriors|samurai warriors|yakuza|shinobi|nightshade|viewtiful joe|castlevania|tmnt|tortugas ninja)\b/.test(lowerTitle)) {
    return "Beat 'em up";
  }
  if (/\b(call of duty|medal of honor|black|killzone|timesplitters|battlefield|sniper|socom|red faction|area 51|swat|ghost recon|rainbow six|doom|quake|half-life|half life|halo)\b/.test(lowerTitle)) {
    return 'Shooter';
  }
  if (/\b(fifa|pes|pro evolution|nba|nfl|wwe|smackdown|raw|nhl|mlb|tennis|skate|tony hawk|tiger woods|madden|fifa street|nba street|virtua tennis|top spin|surf|golf|boxing|fight night)\b/.test(lowerTitle)) {
    return 'Deportes';
  }
  if (/\b(need for speed|nfs|burnout|gran turismo|colin mcrae|nascar|f1|formula 1|midnight club|outrun|wrc|flatout|juiced|auto modellista|ridge racer|test drive|motorstorm|toca|atv)\b/.test(lowerTitle)) {
    return 'Carreras';
  }
  if (/\b(resident evil|silent hill|fatal frame|project zero|obscure|kuon|manhunt|haunting ground|clock tower|siren|forbidden siren|cold fear|suffering|rule of rose|evil dead|alone in the dark)\b/.test(lowerTitle)) {
    return 'Terror';
  }
  if (/\b(tekken|street fighter|mortal kombat|soulcalibur|soul calibur|dragon ball|naruto|guilty gear|king of fighters|virtua fighter|dead or alive|bloody roar|def jam|dbz)\b/.test(lowerTitle)) {
    return 'Lucha';
  }
  if (/\b(disney|pixar|kingdom hearts|toy story|monsters inc|finding nemo|buscando a nemo|cars|incredibles|increibles|lion king|rey leon|aladdin|tarzan|mickey|donald|goofy|lilo|wall-e|ratatouille)\b/.test(lowerTitle)) {
    return 'Disney';
  }
  if (/\b(harry potter|lord of the rings|señor de los anillos|spider-man|spiderman|batman|matrix|star wars|transformers|shrek|pirates of the caribbean|piratas del caribe|indiana jones|james bond|007|godfather|padrino|scarface|catwoman|hulk|iron man|x-men)\b/.test(lowerTitle)) {
    return 'Películas';
  }
  if (/\b(ace combat|heroes of the pacific|air conflicts|sky odyssey|heatseeker|blazing angels|secret weapons|top gun)\b/.test(lowerTitle)) {
    return 'Aviones';
  }
  if (/\b(worms|disgaea|command & conquer|starcraft|dynasty tactics|romance of the three kingdoms)\b/.test(lowerTitle)) {
    return 'Estrategia';
  }
  if (/\b(barbie|dora|diego|bratz|doraemon|lego|peppa|nicktoons)\b/.test(lowerTitle)) {
    return 'Infantiles';
  }
  if (/\b(guitar hero|rock band|singstar|dance dance revolution|ddr|taiko|space invaders|namco museum|pinball|tetris|bust-a-move)\b/.test(lowerTitle)) {
    return 'Arcade';
  }
  if (/\b(tomb raider|ico|shadow of the colossus|okami|prince of persia|beyond good and evil|final fantasy|dragon quest|persona|suikoden|tales of|xenosaga|star ocean|valkyrie profile)\b/.test(lowerTitle)) {
    return 'Aventura';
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
