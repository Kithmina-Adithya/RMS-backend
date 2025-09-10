# =========================
# Stage 1: Build (with devDependencies for TypeScript)
# =========================
FROM node:lts AS builder

WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install all dependencies (including devDependencies)
RUN npm install

# Copy source files
COPY . .

# Build TypeScript to JS
RUN npm run build

# =========================
# Stage 2: Production image
# =========================
FROM node:lts-slim

# Set working directory
WORKDIR /usr/src/app

# Copy only production dependencies
COPY package*.json ./
RUN npm ci --production

# Copy compiled JS from builder stage
COPY --from=builder /usr/src/app/build ./build

# Copy compiled migrations (assuming they are compiled to build folder)
COPY --from=builder /usr/src/app/build/infrastructure/database/migrations ./build/infrastructure/database/migrations

# Copy DataSource file (compiled JS)
COPY --from=builder /usr/src/app/build/infrastructure/connection/datasource.js ./build/infrastructure/connection/datasource.js

# Create uploads folder with correct permissions
RUN mkdir -p /usr/src/app/build/uploads && chown -R node:node /usr/src/app/build/uploads

# =========================
# Default environment variables (can be overridden at runtime)
# =========================
ENV NODE_ENV=production \
    PORT=4001 \
    API_VERSION_PREFIX_V1=api/v1 \
    DB_HOST=postgres-db \
    DB_PORT=5432 \
    DATABASE_NAME=orel_rms \
    DATABASE_USER=postgres \
    DATABASE_PASSWORD=postgre1143 \
    JWT_SECRET=your-very-secure-secret-key-here \
    JWT_EXPIRES_IN=24h

# Switch to non-root user
USER node

# Expose port
EXPOSE ${PORT}

# Run migrations automatically, then start the server
CMD ["sh", "-c", "npx typeorm-ts-node-commonjs migration:run -d build/infrastructure/connection/datasource.js && node build/main.js"]
