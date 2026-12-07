FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=80
ENV RECORDINGS_DIR=/app/recordings
COPY --from=build /app/dist ./dist
COPY server.mjs ./server.mjs
RUN mkdir -p /app/recordings
EXPOSE 80
CMD ["node", "server.mjs"]
