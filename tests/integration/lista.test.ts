import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../backend/src/app';
import { User } from '../../backend/src/models/User';
import { Lista } from '../../backend/src/models/Lista';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smartlist_test';

let authToken: string;
let userId: string;

beforeAll(async () => {
  await mongoose.connect(MONGO_URI);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

beforeEach(async () => {
  // Limpa dados de teste
  await User.deleteMany({});
  await Lista.deleteMany({});

  // Registra e loga um usuário de teste
  const registerRes = await request(app).post('/api/auth/register').send({
    nome: 'Usuário Teste',
    telefone: '11999999999',
    senha: 'senha123',
  });

  authToken = registerRes.body.data.token;
  userId = registerRes.body.data.user._id;
});

describe('GET /api/listas', () => {
  test('retorna 401 sem token', async () => {
    const res = await request(app).get('/api/listas');
    expect(res.status).toBe(401);
  });

  test('retorna lista vazia para usuário novo', async () => {
    const res = await request(app)
      .get('/api/listas')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.listas).toHaveLength(0);
  });
});

describe('POST /api/listas', () => {
  test('cria lista com sucesso', async () => {
    const res = await request(app)
      .post('/api/listas')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ nome: 'Lista Semanal' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.lista.nome).toBe('Lista Semanal');
    expect(res.body.data.lista.userId).toBe(userId);
    expect(res.body.data.lista.ativa).toBe(true);
  });

  test('cria lista com nome padrão se nome não informado', async () => {
    const res = await request(app)
      .post('/api/listas')
      .set('Authorization', `Bearer ${authToken}`)
      .send({});

    expect(res.status).toBe(201);
    expect(res.body.data.lista.nome).toBeTruthy();
  });

  test('retorna 401 sem token', async () => {
    const res = await request(app).post('/api/listas').send({ nome: 'Lista' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/listas/ativa', () => {
  test('cria lista ativa automaticamente se não existir', async () => {
    const res = await request(app)
      .get('/api/listas/ativa')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.lista).toBeTruthy();
    expect(res.body.data.lista.ativa).toBe(true);
    expect(res.body.data.itens).toHaveLength(0);
  });
});
