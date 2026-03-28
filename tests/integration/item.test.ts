import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../backend/src/app';
import { User } from '../../backend/src/models/User';
import { Lista } from '../../backend/src/models/Lista';
import { Item } from '../../backend/src/models/Item';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smartlist_test';

let authToken: string;
let listaId: string;

beforeAll(async () => {
  await mongoose.connect(MONGO_URI);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Lista.deleteMany({});
  await Item.deleteMany({});

  // Registra usuário
  const registerRes = await request(app).post('/api/auth/register').send({
    nome: 'Usuário Teste',
    telefone: '11888888888',
    senha: 'senha123',
  });

  authToken = registerRes.body.data.token;

  // Cria lista
  const listaRes = await request(app)
    .post('/api/listas')
    .set('Authorization', `Bearer ${authToken}`)
    .send({ nome: 'Teste' });

  listaId = listaRes.body.data.lista._id;
});

describe('POST /api/itens', () => {
  test('adiciona item com dados estruturados', async () => {
    const res = await request(app)
      .post('/api/itens')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ listaId, nome: 'maçã', quantidade: 3 });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.itens).toHaveLength(1);
    expect(res.body.data.itens[0].nome).toBe('maçã');
    expect(res.body.data.itens[0].quantidade).toBe(3);
  });

  test('adiciona item via texto NLP: "duas bananas"', async () => {
    const res = await request(app)
      .post('/api/itens')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ listaId, texto: 'duas bananas' });

    expect(res.status).toBe(201);
    expect(res.body.data.itens[0].quantidade).toBe(2);
    expect(res.body.data.itens[0].nome).toBe('banana');
  });

  test('adiciona item via texto NLP: "uma dúzia de ovos"', async () => {
    const res = await request(app)
      .post('/api/itens')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ listaId, texto: 'uma dúzia de ovos' });

    expect(res.status).toBe(201);
    expect(res.body.data.itens[0].quantidade).toBe(12);
    expect(res.body.data.itens[0].nome).toBe('ovo');
  });

  test('agrupa itens iguais (upsert)', async () => {
    await request(app)
      .post('/api/itens')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ listaId, nome: 'maçã', quantidade: 2 });

    await request(app)
      .post('/api/itens')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ listaId, nome: 'maçã', quantidade: 3 });

    const listaRes = await request(app)
      .get(`/api/listas/${listaId}`)
      .set('Authorization', `Bearer ${authToken}`);

    const itens = listaRes.body.data.itens;
    const maca = itens.find((i: any) => i.nome === 'maçã');
    expect(maca.quantidade).toBe(5); // 2 + 3
  });

  test('retorna 400 sem nome ou texto', async () => {
    const res = await request(app)
      .post('/api/itens')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ listaId });

    expect(res.status).toBe(400);
  });
});

describe('PATCH /api/itens/:id', () => {
  test('marca item como comprado', async () => {
    const addRes = await request(app)
      .post('/api/itens')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ listaId, nome: 'leite', quantidade: 1 });

    const itemId = addRes.body.data.itens[0]._id;

    const res = await request(app)
      .patch(`/api/itens/${itemId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ comprado: true });

    expect(res.status).toBe(200);
    expect(res.body.data.item.comprado).toBe(true);
  });

  test('atualiza quantidade', async () => {
    const addRes = await request(app)
      .post('/api/itens')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ listaId, nome: 'arroz', quantidade: 1 });

    const itemId = addRes.body.data.itens[0]._id;

    const res = await request(app)
      .patch(`/api/itens/${itemId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ quantidade: 5 });

    expect(res.status).toBe(200);
    expect(res.body.data.item.quantidade).toBe(5);
  });
});

describe('DELETE /api/itens/:id', () => {
  test('remove item com sucesso', async () => {
    const addRes = await request(app)
      .post('/api/itens')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ listaId, nome: 'café', quantidade: 1 });

    const itemId = addRes.body.data.itens[0]._id;

    const res = await request(app)
      .delete(`/api/itens/${itemId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('retorna 401 sem autenticação', async () => {
    const res = await request(app).delete('/api/itens/507f1f77bcf86cd799439011');
    expect(res.status).toBe(401);
  });
});
