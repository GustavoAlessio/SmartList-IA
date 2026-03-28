/**
 * Módulo de normalização de texto para o NLP.
 * Remove acentos, normaliza plurais, trata capitalização, etc.
 */

// Mapa de plurais comuns → singular
const PLURAIS: Record<string, string> = {
  // Frutas
  'macas': 'maca',
  'maçãs': 'maçã',
  'bananas': 'banana',
  'laranjas': 'laranja',
  'limoes': 'limao',
  'limões': 'limão',
  'uvas': 'uva',
  'melancias': 'melancia',
  'abacaxis': 'abacaxi',
  'morangos': 'morango',
  'peras': 'pera',
  'cerejas': 'cereja',
  'mangas': 'manga',
  'mamoes': 'mamao',
  'mamões': 'mamão',
  'goiabas': 'goiaba',
  'melancias': 'melancia',

  // Verduras e legumes
  'tomates': 'tomate',
  'cebolas': 'cebola',
  'batatas': 'batata',
  'cenouras': 'cenoura',
  'pimentoes': 'pimentao',
  'pimentões': 'pimentão',
  'alfaces': 'alface',
  'brocolis': 'brocolis',
  'brócolis': 'brócolis',
  'courgettes': 'courgette',
  'pepinos': 'pepino',
  'alhos': 'alho',

  // Proteínas
  'ovos': 'ovo',
  'frangos': 'frango',
  'bifes': 'bife',
  'filés': 'filé',
  'files': 'file',
  'peixes': 'peixe',
  'camaroes': 'camarao',
  'camarões': 'camarão',
  'linguicas': 'linguiça',
  'linguiças': 'linguiça',

  // Laticínios
  'queijos': 'queijo',
  'iogurtes': 'iogurte',
  'manteigas': 'manteiga',

  // Mercearia
  'paes': 'pao',
  'pães': 'pão',
  'biscoitos': 'biscoito',
  'bolachas': 'bolacha',
  'macarroes': 'macarrao',
  'macarrões': 'macarrão',
  'arrozes': 'arroz',
  'feijoes': 'feijao',
  'feijões': 'feijão',
  'oleos': 'oleo',
  'óleos': 'óleo',
  'acucares': 'acucar',
  'açúcares': 'açúcar',
  'farinhas': 'farinha',
  'sais': 'sal',

  // Bebidas
  'sucos': 'suco',
  'refrigerantes': 'refrigerante',
  'cervejas': 'cerveja',
  'aguas': 'agua',
  'águas': 'água',
  'vinhos': 'vinho',
  'cafes': 'cafe',
  'cafés': 'café',
  'ches': 'cha',
  'chás': 'chá',

  // Limpeza
  'detergentes': 'detergente',
  'sabonetes': 'sabonete',
  'esponjas': 'esponja',
  'vassouras': 'vassoura',
  'rodos': 'rodo',
};

/**
 * Remove acentos de uma string
 */
export function removeAcentos(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Tenta converter um plural para singular
 * Usa mapa de plurais conhecidos e regras gerais do português
 */
export function singularizar(palavra: string): string {
  const lower = palavra.toLowerCase().trim();

  // Verifica no mapa de plurais
  if (PLURAIS[lower]) return PLURAIS[lower];

  // Verifica versão sem acento no mapa
  const semAcento = removeAcentos(lower);
  if (PLURAIS[semAcento]) return PLURAIS[semAcento];

  // Regras gerais do português para plurais:
  // -ões → -ão (pãezinhos... tratado acima)
  // -ães → -ão (maçãs → maçã é tratado acima)
  // -ais → -al
  if (lower.endsWith('ais') && lower.length > 4) {
    return lower.slice(0, -2) + 'l';
  }
  // -eis → -el
  if (lower.endsWith('eis') && lower.length > 4) {
    return lower.slice(0, -2) + 'l';
  }
  // -is → -il
  if (lower.endsWith('is') && !lower.endsWith('mais') && lower.length > 3) {
    return lower.slice(0, -2) + 'l';
  }
  // -ns → -m
  if (lower.endsWith('ns') && lower.length > 3) {
    return lower.slice(0, -2) + 'm';
  }
  // -s final (regra mais simples)
  if (lower.endsWith('s') && lower.length > 2) {
    // Não remove 's' de palavras que não são plurais (ex: "arroz" não termina em s)
    // Heurística: remove apenas se a palavra base ainda fizer sentido
    const base = lower.slice(0, -1);
    if (base.length >= 3) return base;
  }

  return lower;
}

/**
 * Normaliza um nome de item:
 * - lowercase
 * - trim
 * - singulariza
 * - remove palavras desnecessárias
 */
export function normalizeItemName(nome: string): string {
  let normalized = nome.toLowerCase().trim();

  // Remove artigos soltos no início
  normalized = normalized.replace(/^(o|a|os|as|um|uma|uns|umas)\s+/, '');

  // Remove "de" no início
  normalized = normalized.replace(/^de\s+/, '');

  // Singulariza
  normalized = singularizar(normalized);

  return normalized.trim();
}

/**
 * Limpa e normaliza uma mensagem completa para processamento
 */
export function normalizeMessage(message: string): string {
  return message
    .toLowerCase()
    .trim()
    // Normaliza espaços múltiplos
    .replace(/\s+/g, ' ')
    // Remove pontuação no final
    .replace(/[.!?,;]+$/, '');
}
