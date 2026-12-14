FROM node:20-slim AS frontend-builder

COPY ./frontend/ app

WORKDIR /app

RUN npm install

RUN npm run build


FROM node:20-slim AS backend-builder

COPY ./backend/ app

WORKDIR /app

RUN npm install

RUN npm run build

COPY --from=frontend-builder /app/dist /app/public

EXPOSE 4000
CMD ["node", "dist/server.js"]