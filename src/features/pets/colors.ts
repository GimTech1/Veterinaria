import type { PetSpecies } from '@/types';

/**
 * Cores e padrões de pelagem mais comuns por espécie.
 * Lista é sugestão (datalist) — usuário pode digitar valor livre.
 */

const dogColors = [
  'Caramelo',
  'Preto sólido',
  'Preto e branco',
  'Tricolor (preto, branco e marrom)',
  'Branco',
  'Marrom (chocolate)',
  'Marrom claro',
  'Marrom escuro',
  'Mel',
  'Dourado',
  'Creme',
  'Apricot',
  'Cinza',
  'Cinza chumbo',
  'Tigrado',
  'Rajado',
  'Bicolor',
  'Sable',
  'Ruivo',
  'Fulvo',
  'Fawn',
  'Merle azul',
  'Merle vermelho',
  'Pintado',
  'Branco com manchas pretas',
  'Branco com manchas marrons',
];

const catColors = [
  'Preto',
  'Branco',
  'Cinza (azul)',
  'Cinza claro',
  'Tigrado (tabby)',
  'Tigrado escuro',
  'Tigrado claro',
  'Tigrado prata',
  'Bicolor preto e branco',
  'Bicolor cinza e branco',
  'Tricolor (calico)',
  'Escaminha (tortoiseshell)',
  'Siamês (colorpoint)',
  'Smoke',
  'Laranja',
  'Vermelho',
  'Creme',
  'Chocolate',
  'Lilás',
  'Marrom',
  'Branco com manchas',
];

const birdColors = [
  'Verde',
  'Amarelo',
  'Azul',
  'Branco',
  'Cinza',
  'Multicor',
  'Verde e amarelo',
  'Azul e branco',
  'Vermelho',
  'Lutino',
  'Albino',
  'Arlequim',
];

const rabbitColors = [
  'Branco',
  'Preto',
  'Marrom',
  'Cinza',
  'Bege',
  'Caramelo',
  'Bicolor',
  'Manchado',
  'Atigrado',
  'Branco com olhos vermelhos',
  'Branco com olhos azuis',
];

const rodentColors = [
  'Branco',
  'Preto',
  'Cinza',
  'Bege',
  'Marrom',
  'Caramelo',
  'Manchado',
  'Tricolor',
  'Albino',
  'Hooded (capuz)',
];

const reptileColors = [
  'Verde',
  'Marrom',
  'Amarelo',
  'Cinza',
  'Preto',
  'Multicor',
  'Albino',
  'Listrado',
  'Manchado',
];

export const COLORS_BY_SPECIES: Record<PetSpecies, string[]> = {
  dog: dogColors,
  cat: catColors,
  bird: birdColors,
  rabbit: rabbitColors,
  rodent: rodentColors,
  reptile: reptileColors,
  other: [],
};
