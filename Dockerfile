FROM node:26-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY --chown=node:node src ./src

RUN mkdir -p logs uploads && chown -R node:node logs uploads

USER node

EXPOSE 8080

CMD ["npm", "start"]