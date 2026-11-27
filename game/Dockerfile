# build the react app, then serve the static files with nginx
FROM node:24-alpine AS build
WORKDIR /game
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /game/dist /usr/share/nginx/html
EXPOSE 80
