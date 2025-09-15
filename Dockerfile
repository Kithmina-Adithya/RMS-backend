FROM node:lts AS builder

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

FROM node:lts-slim

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm ci --production

COPY --from=builder /usr/src/app/build ./build

COPY --from=builder /usr/src/app/build/infrastructure/database/migrations ./build/infrastructure/database/migrations

COPY --from=builder /usr/src/app/build/infrastructure/connection/datasource.js ./build/infrastructure/connection/datasource.js

RUN mkdir -p /usr/src/app/build/uploads && chown -R node:node /usr/src/app/build/uploads


ENV NODE_ENV=production \
    PORT=4001 \
    API_VERSION_PREFIX_V1=api/v1 \
    DB_HOST=postgres-db \
    DB_PORT=5432 \
    DATABASE_NAME=orel_rms \
    DATABASE_USER=postgres \
    DATABASE_PASSWORD=postgre1143 \
    JWT_EXPIRES_IN=24h

USER node

EXPOSE ${PORT}

CMD ["sh", "-c", "npx typeorm-ts-node-commonjs migration:run -d build/infrastructure/connection/datasource.js && node build/main.js"]
