import { wordToNumber, isWordNumber } from '../../backend/src/modules/nlp/wordToNumber';

describe('wordToNumber', () => {
  describe('Números básicos', () => {
    const casos: [string, number][] = [
      ['um', 1],
      ['uma', 1],
      ['dois', 2],
      ['duas', 2],
      ['três', 3],
      ['tres', 3],
      ['quatro', 4],
      ['cinco', 5],
      ['seis', 6],
      ['sete', 7],
      ['oito', 8],
      ['nove', 9],
      ['dez', 10],
      ['onze', 11],
      ['doze', 12],
    ];

    test.each(casos)('"%s" → %d', (texto, esperado) => {
      expect(wordToNumber(texto)).toBe(esperado);
    });
  });

  describe('Expressões especiais', () => {
    test('meia dúzia → 6', () => {
      expect(wordToNumber('meia dúzia')).toBe(6);
    });

    test('meia duzia (sem acento) → 6', () => {
      expect(wordToNumber('meia duzia')).toBe(6);
    });

    test('uma dúzia → 12', () => {
      expect(wordToNumber('uma dúzia')).toBe(12);
    });

    test('uma duzia (sem acento) → 12', () => {
      expect(wordToNumber('uma duzia')).toBe(12);
    });

    test('dúzia → 12', () => {
      expect(wordToNumber('dúzia')).toBe(12);
    });
  });

  describe('Números compostos', () => {
    test('vinte e um → 21', () => {
      expect(wordToNumber('vinte e um')).toBe(21);
    });

    test('trinta e dois → 32', () => {
      expect(wordToNumber('trinta e dois')).toBe(32);
    });
  });

  describe('Casos inválidos', () => {
    test('string aleatória retorna null', () => {
      expect(wordToNumber('banana')).toBeNull();
    });

    test('string vazia retorna null', () => {
      expect(wordToNumber('')).toBeNull();
    });
  });
});

describe('isWordNumber', () => {
  test('"dois" é uma palavra numérica', () => {
    expect(isWordNumber('dois')).toBe(true);
  });

  test('"banana" não é uma palavra numérica', () => {
    expect(isWordNumber('banana')).toBe(false);
  });

  test('"meia dúzia" é uma palavra numérica', () => {
    expect(isWordNumber('meia dúzia')).toBe(true);
  });
});
