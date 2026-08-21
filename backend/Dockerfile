FROM node:20-alpine AS base
WORKDIR /app
COPY package.json ./
COPY shared/package.json ./shared/
COPY server/package.json ./server/
RUN npm install --workspace=server --workspace=shared

FROM base AS build
COPY shared ./shared
COPY server ./server
WORKDIR /app/server
CMD ["node", "src/index.js"]
