import { POKEAPI_BASE, CRY_BASE } from './config';
import { Pokemon, Move, Stat } from './dataService';
import { capitalize, normalize } from '../utils/strings';

const typeCache = new Map<string, string>();
const statCache = new Map<string, string>();
const moveCache = new Map<string, { name: string; desc?: string }>();

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

async function getFrenchSpeciesName(speciesUrl: string, fallbackName: string): Promise<string> {
  try {
    const species = await fetchJson<any>(speciesUrl);
    const fr = species.names?.find((n: any) => n.language?.name === 'fr');
    return fr?.name || capitalize(fallbackName);
  } catch {
    return capitalize(fallbackName);
  }
}

async function getFrenchTypeName(typeName: string): Promise<string> {
  const key = normalize(typeName);
  if (typeCache.has(key)) return typeCache.get(key)!;
  try {
    const type = await fetchJson<any>(`${POKEAPI_BASE}/type/${typeName}`);
    const fr = type.names?.find((n: any) => n.language?.name === 'fr');
    const val = fr?.name || capitalize(typeName);
    typeCache.set(key, val);
    return val;
  } catch {
    const val = capitalize(typeName);
    typeCache.set(key, val);
    return val;
  }
}

async function getFrenchStatName(statName: string): Promise<string> {
  const key = normalize(statName);
  if (statCache.has(key)) return statCache.get(key)!;
  try {
    const stat = await fetchJson<any>(`${POKEAPI_BASE}/stat/${statName}`);
    const fr = stat.names?.find((n: any) => n.language?.name === 'fr');
    const val = fr?.name || capitalize(statName);
    statCache.set(key, val);
    return val;
  } catch {
    const val = capitalize(statName);
    statCache.set(key, val);
    return val;
  }
}

async function getFrenchMove(moveUrl: string, fallbackName: string): Promise<{ name: string; desc?: string }> {
  const key = moveUrl;
  if (moveCache.has(key)) return moveCache.get(key)!;
  try {
    const move = await fetchJson<any>(moveUrl);
    const frNameObj = move.names?.find((n: any) => n.language?.name === 'fr');
    let frDesc = '';
    if (move.flavor_text_entries) {
      const frFlavor = move.flavor_text_entries.find((e: any) => e.language?.name === 'fr');
      frDesc = frFlavor ? String(frFlavor.flavor_text).replace(/\f/g, ' ') : '';
    }
    const val = { name: frNameObj?.name || capitalize(fallbackName), desc: frDesc };
    moveCache.set(key, val);
    return val;
  } catch {
    const val = { name: capitalize(fallbackName) };
    moveCache.set(key, val);
    return val;
  }
}

export async function fetchPokemonList(page: number, pageSize: number): Promise<{ urls: string[]; count: number }>{
  const offset = (page - 1) * pageSize;
  const data = await fetchJson<any>(`${POKEAPI_BASE}/pokemon?limit=${pageSize}&offset=${offset}`);
  const urls = (data.results || []).map((r: any) => r.url);
  return { urls, count: data.count || 0 };
}

export async function fetchPokemonDetails(url: string): Promise<Pokemon> {
  const data = await fetchJson<any>(url);
  const frName = await getFrenchSpeciesName(data.species?.url, data.name);

  const frTypes: string[] = [];
  for (const t of data.types || []) {
    const frType = await getFrenchTypeName(t.type?.name);
    frTypes.push(frType);
  }

  const stats: Stat[] = [];
  for (const s of data.stats || []) {
    const frStat = await getFrenchStatName(s.stat?.name);
    stats.push({ name: frStat, value: s.base_stat });
  }

  const moves: Move[] = [];
  for (let i = 0; i < Math.min(4, (data.moves || []).length); i++) {
    const m = data.moves[i];
    const frMove = await getFrenchMove(m.move?.url, m.move?.name);
    moves.push({ name: frMove.name, desc: frMove.desc });
  }

  const imageUrl = data.sprites?.other?.['official-artwork']?.front_default || data.sprites?.front_default || undefined;
  const cryUrl = `${CRY_BASE}/${data.id}.ogg`;

  return {
    id: data.id,
    name: data.name,
    frName,
    frTypes,
    imageUrl,
    height: data.height ? data.height / 10 : undefined,
    weight: data.weight ? data.weight / 10 : undefined,
    base_experience: data.base_experience,
    stats,
    moves,
    cryUrl,
  };
}

export async function loadPage(page: number, pageSize: number): Promise<{ items: Pokemon[]; count: number }>{
  const { urls, count } = await fetchPokemonList(page, pageSize);
  const items = await Promise.all(urls.map(u => fetchPokemonDetails(u)));
  return { items, count };
}

export async function searchOne(query: string): Promise<Pokemon | null> {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  try {
    const url = `${POKEAPI_BASE}/pokemon/${q}`;
    return await fetchPokemonDetails(url);
  } catch {
    return null;
  }
}

export async function getCount(): Promise<number> {
  const data = await fetchJson<any>(`${POKEAPI_BASE}/pokemon?limit=1&offset=0`);
  return data.count || 0;
}
