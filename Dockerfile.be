# Stage 1: Builder - Install dependencies and compile TS
FROM node:20-alpine AS builder

WORKDIR /app

# 1. Copy dependency files first for layer caching
COPY package*.json ./
COPY tsconfig*.json ./

# 2. Install all dependencies (including devDependencies for build)
RUN npm ci

# 3. Copy source files
COPY src ./src

# 4. Build the backend with production TS config
RUN npm run build:be

# Stage 2: Runtime - Production image
FROM node:20-alpine

WORKDIR /app

# 1. Copy only production files from builder
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/dist ./dist

# 2. Install ONLY production dependencies
RUN npm ci --omit=dev

# 3. Runtime configuration
ENV NODE_ENV=production
USER root
