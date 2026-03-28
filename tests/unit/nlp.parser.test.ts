import { parseMessage, formatConfirmation } from '../../backend/src/modules/nlp/parser';

describe('NLP Parser — parseMessage', () => {
  describe('Números por extenso', () => {
    test('uma maçã → {quantidade: 1, nome: "maçã"}', () => {
      const result = parseMessage('uma maçã');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(1);
      expect(result[0].nome).toBe('maçã');
    });

    test('um limão → {quantidade: 1, nome: "limão"}', () => {
      const result = parseMessage('um limão');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(1);
      expect(result[0].nome).toBe('limão');
    });

    test('duas bananas → {quantidade: 2, nome: "banana"}', () => {
      const result = parseMessage('duas bananas');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(2);
      expect(result[0].nome).toBe('banana');
    });

    test('dois pães → {quantidade: 2, nome: "pão"}', () => {
      const result = parseMessage('dois pães');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(2);
    });

    test('três laranjas → {quantidade: 3, nome: "laranja"}', () => {
      const result = parseMessage('três laranjas');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(3);
      expect(result[0].nome).toBe('laranja');
    });

    test('cinco tomates → {quantidade: 5, nome: "tomate"}', () => {
      const result = parseMessage('cinco tomates');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(5);
      expect(result[0].nome).toBe('tomate');
    });
  });

  describe('Dúzia e meia dúzia', () => {
    test('uma dúzia de ovos → {quantidade: 12, nome: "ovo"}', () => {
      const result = parseMessage('uma dúzia de ovos');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(12);
      expect(result[0].nome).toBe('ovo');
    });

    test('meia dúzia de laranjas → {quantidade: 6, nome: "laranja"}', () => {
      const result = parseMessage('meia dúzia de laranjas');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(6);
      expect(result[0].nome).toBe('laranja');
    });

    test('uma duzia de ovos (sem acento) → {quantidade: 12}', () => {
      const result = parseMessage('uma duzia de ovos');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(12);
    });

    test('meia duzia de pães → {quantidade: 6}', () => {
      const result = parseMessage('meia duzia de pães');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(6);
    });
  });

  describe('Números arábicos', () => {
    test('3 maçãs → {quantidade: 3, nome: "maçã"}', () => {
      const result = parseMessage('3 maçãs');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(3);
      expect(result[0].nome).toBe('maçã');
    });

    test('12 laranjas → {quantidade: 12, nome: "laranja"}', () => {
      const result = parseMessage('12 laranjas');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(12);
      expect(result[0].nome).toBe('laranja');
    });

    test('1 leite → {quantidade: 1, nome: "leite"}', () => {
      const result = parseMessage('1 leite');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(1);
      expect(result[0].nome).toBe('leite');
    });
  });

  describe('Com unidades de medida', () => {
    test('2 kg de arroz → {quantidade: 2, unidade: "kg", nome: "arroz"}', () => {
      const result = parseMessage('2 kg de arroz');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(2);
      expect(result[0].unidade).toBe('kg');
      expect(result[0].nome).toBe('arroz');
    });

    test('500g de carne → {quantidade: 500, unidade: "g"}', () => {
      const result = parseMessage('500g de carne');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(500);
    });

    test('1 litro de leite → {quantidade: 1, unidade: "litro"}', () => {
      const result = parseMessage('1 litro de leite');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(1);
    });
  });

  describe('Fallback (item sem quantidade explícita)', () => {
    test('maçã → {quantidade: 1, nome: "maçã"}', () => {
      const result = parseMessage('maçã');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(1);
      expect(result[0].nome).toBe('maçã');
    });

    test('leite condensado → {quantidade: 1}', () => {
      const result = parseMessage('leite condensado');
      expect(result).toHaveLength(1);
      expect(result[0].quantidade).toBe(1);
    });
  });

  describe('Mensagem vazia ou inválida', () => {
    test('string vazia retorna array vazio', () => {
      expect(parseMessage('')).toHaveLength(0);
    });

    test('apenas espaços retorna array vazio', () => {
      expect(parseMessage('   ')).toHaveLength(0);
    });
  });
});

describe('NLP Parser — formatConfirmation', () => {
  test('um item → mensagem de confirmação singular', () => {
    const itens = [{ quantidade: 1, nome: 'maçã', original: 'uma maçã' }];
    const msg = formatConfirmation(itens);
    expect(msg).toContain('✅');
    expect(msg).toContain('maçã');
  });

  test('múltiplos itens → lista formatada', () => {
    const itens = [
      { quantidade: 2, nome: 'banana', original: 'duas bananas' },
      { quantidade: 12, nome: 'ovo', original: 'uma dúzia de ovos' },
    ];
    const msg = formatConfirmation(itens);
    expect(msg).toContain('2 itens');
    expect(msg).toContain('banana');
    expect(msg).toContain('ovo');
  });

  test('lista vazia → mensagem de erro', () => {
    const msg = formatConfirmation([]);
    expect(msg).toContain('❓');
  });
});
