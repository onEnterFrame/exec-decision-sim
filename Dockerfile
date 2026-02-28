FROM node:22-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm ci --production

COPY backend/ .

EXPOSE 8080

ENV PORT=8080

CMD ["node", "server.js"]
