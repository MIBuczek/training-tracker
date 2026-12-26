FROM node:24-alpine AS build

WORKDIR /workspace

RUN corepack enable

COPY package.json yarn.lock ./
COPY apps/api/prisma/schema.prisma apps/api/prisma/schema.prisma
RUN yarn install --frozen-lockfile

COPY . .
RUN yarn db:generate \
  && yarn nx build api \
  && yarn nx build web

FROM node:24-alpine AS api

ENV NODE_ENV=production
ENV PORT=3000
WORKDIR /app

COPY --from=build /workspace/package.json ./package.json
COPY --from=build /workspace/node_modules ./node_modules
COPY --from=build /workspace/dist/apps/api ./dist/apps/api
COPY --from=build /workspace/apps/api/prisma ./apps/api/prisma

EXPOSE 3000
CMD ["node", "dist/apps/api/src/main.js"]

FROM nginx:1.27-alpine AS web

COPY --from=build /workspace/dist/apps/web /usr/share/nginx/html
COPY infra/docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
