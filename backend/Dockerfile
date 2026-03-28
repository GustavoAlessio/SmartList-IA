FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production=false

COPY . .
RUN npm run build

# Produção
FROM node:20-alpine AS production

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

COPY --from=builder /app/dist ./dist

# Cria diretório para sessão WhatsApp
RUN mkdir -p /app/whatsapp-auth

EXPOSE 3000

CMD ["node", "dist/server.js"]
