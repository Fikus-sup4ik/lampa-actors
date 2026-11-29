# --- збірка плагіна (ES5) ---
FROM node:22-alpine AS plugin
WORKDIR /plugin
COPY plugin/package*.json ./
RUN npm ci
COPY plugin/ ./
RUN npm run build && npm run check:es5

# --- збірка сервера ---
FROM node:22-alpine AS build
WORKDIR /app
RUN apk add --no-cache python3 make g++
COPY server/package*.json ./
RUN npm ci
COPY server/tsconfig.json ./
COPY server/src ./src
RUN npm run build && npm prune --omit=dev

# --- runtime ---
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production \
    DATABASE_PATH=/data/actors.db \
    PLUGIN_FILE=/app/public/actors.js \
    PORT=8080
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY server/package.json ./
COPY server/drizzle ./drizzle
COPY --from=plugin /plugin/dist/actors.js ./public/actors.js
RUN mkdir -p /data && chown -R node:node /data
USER node
VOLUME ["/data"]
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -qO- http://127.0.0.1:8080/health || exit 1
CMD ["node", "dist/index.js"]
