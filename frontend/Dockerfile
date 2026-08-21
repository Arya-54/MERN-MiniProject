FROM node:20-alpine AS build
WORKDIR /app
COPY package.json ./
COPY shared/package.json ./shared/
COPY client/package.json ./client/
RUN npm install --workspace=client --workspace=shared
COPY shared ./shared
COPY client ./client
WORKDIR /app/client
RUN npm run build

FROM nginx:alpine
COPY client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/client/dist /usr/share/nginx/html
EXPOSE 80
