/**
 * Módulo de conversão de palavras numéricas em português para números.
 * Suporta: um/uma → 1, dois/duas → 2, meia dúzia → 6, uma dúzia → 12, etc.
 */

// Mapa de expressões especiais (multi-palavra, verificadas primeiro)
const EXPRESSOES_ESPECIAIS: Record<string, number> = {
  'meia duzia': 6,
  'meia dúzia': 6,
  'uma duzia': 12,
  'uma dúzia': 12,
  'um par': 2,
  'uma dezena': 10,
  'duas duzias': 24,
  'duas dúzias': 24,
};

// Mapa de palavras simples
const PALAVRAS_SIMPLES: Record<string, number> = {
  // Artigos que indicam 1
  'um': 1,
  'uma': 1,

  // Números básicos
  'dois': 2,
  'duas': 2,
  'tres': 3,
  'três': 3,
  'quatro': 4,
  'cinco': 5,
  'seis': 6,
  'sete': 7,
  'oito': 8,
  'nove': 9,
  'dez': 10,
  'onze': 11,
  'doze': 12,
  'treze': 13,
  'catorze': 14,
  'quatorze': 14,
  'quinze': 15,
  'dezesseis': 16,
  'dezessete': 17,
  'dezoito': 18,
  'dezenove': 19,
  'vinte': 20,
  'trinta': 30,
  'quarenta': 40,
  'cinquenta': 50,
  'cem': 100,
  'cento': 100,

  // Coletivos
  'duzia': 12,
  'dúzia': 12,
  'dezena': 10,
  'par': 2,
};

/**
 * Converte uma expressão textual em número.
 * Retorna null se não encontrar correspondência.
 */
export function wordToNumber(text: string): number | null {
  const normalized = text.toLowerCase().trim();

  // Verifica expressões especiais primeiro (multi-palavra)
  for (const [expressao, valor] of Object.entries(EXPRESSOES_ESPECIAIS)) {
    if (normalized.includes(expressao)) {
      return valor;
    }
  }

  // Verifica palavras simples
  if (PALAVRAS_SIMPLES[normalized] !== undefined) {
    return PALAVRAS_SIMPLES[normalized];
  }

  // Tenta extrair número composto (ex: "vinte e dois" → 22)
  const composto = parseCompost(normalized);
  if (composto !== null) return composto;

  return null;
}

/**
 * Tenta parsear números compostos como "vinte e dois", "trinta e cinco"
 */
function parseCompost(text: string): number | null {
  const partes = text.split(/\s+e\s+/);
  if (partes.length !== 2) return null;

  const dezena = PALAVRAS_SIMPLES[partes[0].trim()];
  const unidade = PALAVRAS_SIMPLES[partes[1].trim()];

  if (dezena !== undefined && unidade !== undefined && dezena >= 10 && unidade < 10) {
    return dezena + unidade;
  }

  return null;
}

/**
 * Verifica se uma string é uma palavra numérica em português
 */
export function isWordNumber(text: string): boolean {
  const normalized = text.toLowerCase().trim();
  return (
    PALAVRAS_SIMPLES[normalized] !== undefined ||
    Object.keys(EXPRESSOES_ESPECIAIS).some((e) => normalized.includes(e)) ||
    parseCompost(normalized) !== null
  );
}

/**
 * Retorna todas as palavras numéricas conhecidas (para regex)
 */
export function getWordNumberKeys(): string[] {
  return [...Object.keys(PALAVRAS_SIMPLES), ...Object.keys(EXPRESSOES_ESPECIAIS)];
}
