FROM node:20-slim

COPY ./frontend/ app

WORKDIR /app

RUN npm install


RUN npm run build
