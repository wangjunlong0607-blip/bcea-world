# The whole world in one small container: the page, and the server that keeps visitors in step.
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.mjs planks*.* ./
COPY public ./public
ENV NODE_ENV=production PORT=8080 MEDIA_DIR=/data/media
RUN mkdir -p /data/media && chown -R node /data
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]
