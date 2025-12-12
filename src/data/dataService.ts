import pokemonData from '../../assets/data/pokemon.json';
import { normalize } from '../utils/strings';

export type Move = { name: string; desc?: string };
export type Stat = { name: string; value: number };
export type Pokemon = {
  id: number;
  name: string;
  frName: string;
  frTypes: string[];
  imageUrl?: string;
  height?: number;
  weight?: number;
  base_experience?: number;
  stats?: Stat[];
  moves?: Move[];
  cryUrl?: string;
};

let cache: Pokemon[] | null = null;

export function loadAll(): Pokemon[] {
  if (!cache) {
    cache = (pokemonData as Pokemon[]);
  }
  return cache;
}

export function getPage(page: number, pageSize: number): Pokemon[] {
  const all = loadAll();
  const start = (page - 1) * pageSize;
  return all.slice(start, start + pageSize);
}

export function getTotal(): number {
  return loadAll().length;
}

export function search(query: string): Pokemon[] {
  const q = normalize(query.trim());
  if (!q) return loadAll();
  return loadAll().filter(p => {
    return (
      normalize(p.name).includes(q) ||
      normalize(p.frName).includes(q) ||
      String(p.id).includes(q)
    );
  });
}
