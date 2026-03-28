# 🛒 SmartList AI

Lista de Compras Inteligente com Integração WhatsApp

## Visão Geral

O SmartList AI permite adicionar itens à lista de compras através de mensagens em linguagem natural via WhatsApp. O sistema interpreta automaticamente as mensagens e atualiza a lista em tempo real no aplicativo mobile.

**Exemplos:**
- `"uma maçã"` → 1 maçã
- `"duas bananas"` → 2 bananas
- `"uma dúzia de ovos"` → 12 ovos
- `"meia dúzia de laranjas"` → 6 laranjas

---

## Arquitetura

```
┌─────────────┐    mensagem    ┌─────────────┐    salva    ┌──────────┐
│  WhatsApp   │ ─────────────▶ │   Backend   │ ──────────▶ │ MongoDB  │
│  (Baileys)  │                │  Node.js/TS │             └──────────┘
└─────────────┘                │             │    socket.io
                               │    NLP      │ ──────────▶ ┌──────────┐
                               │   Parser    │             │  App     │
                               └─────────────┘             │  Mobile  │
                                      │                    │  (Expo)  │
                               ✅ confirmação               └──────────┘
                               via WhatsApp
```

---

## Pré-requisitos

- Node.js >= 18
- MongoDB >= 7 (ou Docker)
- Expo CLI (`npm install -g expo-cli`)

---

## Setup Rápido

### 1. Clone e instale

```bash
git clone <repo-url>
cd SmartList-IA
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edite .env com suas configurações
npm install
npm run dev
```

Na primeira execução, um **QR Code** aparecerá no console. Escaneie com o WhatsApp para autenticar.

### 3. Mobile

```bash
cd mobile
npm install
npx expo start
```

Escaneie o QR Code com o app Expo Go.

### 4. Com Docker (recomendado)

```bash
cp backend/.env.example backend/.env
# Edite backend/.env
docker-compose up -d
```

---

## Variáveis de Ambiente (backend/.env)

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `PORT` | Porta do servidor | `3000` |
| `MONGODB_URI` | URI do MongoDB | `mongodb://localhost:27017/smartlist` |
| `JWT_SECRET` | Chave secreta JWT | *(obrigatório)* |
| `JWT_EXPIRES_IN` | Expiração do token | `7d` |
| `WHATSAPP_SESSION_PATH` | Caminho para sessão WhatsApp | `./whatsapp-auth` |
| `CORS_ORIGINS` | Origens permitidas | `http://localhost:19006` |

---

## API Endpoints

### Autenticação
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/register` | Registrar usuário |
| POST | `/api/auth/login` | Login |

### Listas
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/listas` | Listar todas as listas |
| POST | `/api/listas` | Criar nova lista |

### Itens
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/itens` | Adicionar item |
| PATCH | `/api/itens/:id` | Atualizar item |
| DELETE | `/api/itens/:id` | Remover item |

---

## Estrutura do Projeto

```
SmartList-IA/
├── backend/
│   ├── src/
│   │   ├── config/          # Configurações (DB, env, logger)
│   │   ├── models/          # Modelos MongoDB
│   │   ├── repositories/    # Camada de acesso a dados
│   │   ├── services/        # Lógica de negócio
│   │   ├── controllers/     # Handlers HTTP
│   │   ├── routes/          # Definição de rotas
│   │   ├── middlewares/     # Auth, validação, rate limit
│   │   ├── modules/nlp/     # Parser de linguagem natural
│   │   └── websocket/       # Socket.IO
│   └── tests/               # Testes unitários e integração
├── mobile/
│   └── src/
│       ├── screens/         # Telas do app
│       ├── components/      # Componentes reutilizáveis
│       ├── services/        # API e Socket
│       ├── hooks/           # Custom hooks
│       └── store/           # Estado global (Zustand)
└── docker-compose.yml
```

---

## Testes

```bash
cd backend
npm test              # Todos os testes
npm run test:watch    # Watch mode
npm run test:coverage # Com cobertura
```

---

## Tecnologias

**Backend:** Node.js, TypeScript, Express, MongoDB/Mongoose, Socket.IO, Baileys, JWT, Zod, Winston, Jest

**Mobile:** React Native, Expo, TypeScript, Zustand, Socket.IO Client, Axios, React Navigation
