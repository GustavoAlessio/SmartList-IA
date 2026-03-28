/**
 * Parser de linguagem natural para português.
 * Converte mensagens de texto em itens estruturados de lista de compras.
 *
 * Exemplos:
 *   "uma maçã"          → { quantidade: 1, nome: "maçã" }
 *   "duas bananas"      → { quantidade: 2, nome: "banana" }
 *   "meia dúzia de ovos"→ { quantidade: 6, nome: "ovo" }
 *   "uma dúzia de ovos" → { quantidade: 12, nome: "ovo" }
 *   "3 maçãs"           → { quantidade: 3, nome: "maçã" }
 *   "12 laranjas"       → { quantidade: 12, nome: "laranja" }
 */

import { wordToNumber } from './wordToNumber';
import { normalizeMessage, normalizeItemName } from './normalizer';
import { ParsedItem } from '../../types';

// Padrão: dúzia/meia dúzia de <item>
const DUZIA_PATTERN =
  /^(meia\s+d[uú]zia|uma?\s+d[uú]zia|duas?\s+d[uú]zias?|d[uú]zia)\s+de\s+(.+)$/i;

// Padrão: número arábico + item (ex: "3 maçãs", "1,5 kg de arroz")
const NUMERO_ARABICO_PATTERN = /^(\d+(?:[.,]\d+)?)\s+(.+)$/;

// Padrão: palavra numérica + item (ex: "duas bananas", "cinco laranjas")
const NUMERO_EXTENSO_PATTERN =
  /^(um|uma|dois|duas|tr[eê]s|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|catorze|quatorze|quinze|dezesseis|dezessete|dezoito|dezenove|vinte|trinta|quarenta|cinquenta|cem|cento)(\s+e\s+\w+)?\s+(.+)$/i;

// Padrão: <quantidade> kg/g/l/ml de <item>
const UNIDADE_PATTERN =
  /^(\d+(?:[.,]\d+)?)\s*(kg|g|gr|gramas?|kilo(?:gramas?)?|l|lt|litros?|ml|mililitros?|pacote[s]?|caixa[s]?|lata[s]?|garrafa[s]?|saco[s]?|unidades?|un)\s+(?:de\s+)?(.+)$/i;

// Separadores de múltiplos itens numa mesma mensagem
const SEPARADORES = /[,;]\s*|\s+e\s+também\s+|\s*\n\s*/;

/**
 * Faz o parse de uma única linha/item
 */
function parseSingleItem(texto: string): ParsedItem | null {
  const textoNorm = normalizeMessage(texto);

  if (!textoNorm || textoNorm.length < 2) return null;

  // 1. Verifica padrão de dúzia
  const duziaMatch = textoNorm.match(DUZIA_PATTERN);
  if (duziaMatch) {
    const qtdText = duziaMatch[1].toLowerCase();
    let quantidade = 12;
    if (qtdText.includes('meia')) quantidade = 6;
    else if (qtdText.includes('duas')) quantidade = 24;

    return {
      quantidade,
      nome: normalizeItemName(duziaMatch[2]),
      original: texto,
    };
  }

  // 2. Verifica padrão com unidade de medida
  const unidadeMatch = textoNorm.match(UNIDADE_PATTERN);
  if (unidadeMatch) {
    const qtd = parseFloat(unidadeMatch[1].replace(',', '.'));
    return {
      quantidade: qtd,
      unidade: unidadeMatch[2].toLowerCase(),
      nome: normalizeItemName(unidadeMatch[3]),
      original: texto,
    };
  }

  // 3. Verifica padrão numérico arábico
  const numMatch = textoNorm.match(NUMERO_ARABICO_PATTERN);
  if (numMatch) {
    const qtd = parseFloat(numMatch[1].replace(',', '.'));
    if (!isNaN(qtd) && qtd > 0) {
      return {
        quantidade: qtd,
        nome: normalizeItemName(numMatch[2]),
        original: texto,
      };
    }
  }

  // 4. Verifica padrão com número por extenso
  const extensoMatch = textoNorm.match(NUMERO_EXTENSO_PATTERN);
  if (extensoMatch) {
    // Reconstrói o texto numérico (pode ser composto como "vinte e dois")
    const numTexto = extensoMatch[2]
      ? extensoMatch[1] + extensoMatch[2]
      : extensoMatch[1];
    const qtd = wordToNumber(numTexto);

    if (qtd !== null) {
      // O item é o que vem depois do número
      const itemTexto = extensoMatch[3];
      return {
        quantidade: qtd,
        nome: normalizeItemName(itemTexto),
        original: texto,
      };
    }
  }

  // 5. Fallback: tudo é o nome do item com quantidade 1
  // Tenta remover artigo inicial (um, uma, o, a)
  const semArtigo = textoNorm.replace(/^(um|uma|o|a)\s+/i, '');
  const qtdWord = wordToNumber(textoNorm.split(' ')[0]);

  if (qtdWord !== null && textoNorm.split(' ').length > 1) {
    // Primeira palavra é um número, resto é o item
    const parts = textoNorm.split(' ');
    return {
      quantidade: qtdWord,
      nome: normalizeItemName(parts.slice(1).join(' ')),
      original: texto,
    };
  }

  return {
    quantidade: 1,
    nome: normalizeItemName(semArtigo || textoNorm),
    original: texto,
  };
}

/**
 * Faz o parse de uma mensagem completa, podendo conter múltiplos itens.
 * Retorna array de itens parseados.
 */
export function parseMessage(message: string): ParsedItem[] {
  if (!message || message.trim().length === 0) return [];

  // Divide em múltiplos itens se houver separadores
  const partes = message.split(SEPARADORES).map((p) => p.trim()).filter((p) => p.length > 0);

  const itens: ParsedItem[] = [];

  for (const parte of partes) {
    const item = parseSingleItem(parte);
    if (item && item.nome.length > 0) {
      itens.push(item);
    }
  }

  return itens;
}

/**
 * Formata uma resposta de confirmação para o usuário
 */
export function formatConfirmation(itens: ParsedItem[]): string {
  if (itens.length === 0) {
    return '❓ Não entendi o item. Tente: "2 maçãs" ou "uma dúzia de ovos"';
  }

  if (itens.length === 1) {
    const item = itens[0];
    const unidade = item.unidade ? ` ${item.unidade}` : '';
    return `✅ ${item.quantidade}${unidade} ${item.nome} adicionado(s) à sua lista`;
  }

  const linhas = itens.map((item) => {
    const unidade = item.unidade ? ` ${item.unidade}` : '';
    return `  • ${item.quantidade}${unidade} ${item.nome}`;
  });

  return `✅ ${itens.length} itens adicionados à sua lista:\n${linhas.join('\n')}`;
}
