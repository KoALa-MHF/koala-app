FROM node:26-bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends dumb-init python3 make g++
WORKDIR /usr/src/app
# the Nx daemon only helps with repeated commands; in a one-off build it just adds a process that can fail
ENV NX_DAEMON=false
COPY package.json package-lock.json nx.json decorate-angular-cli.js tsconfig.base.json ./
RUN npm ci
COPY ./apps/koala-frontend /usr/src/app/apps/koala-frontend
COPY ./libs /usr/src/app/libs
RUN npx nx build koala-frontend
RUN npm prune --omit=dev

FROM nginx:1.31.11-alpine
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /usr/src/app/dist/apps/koala-frontend /usr/share/nginx/html
