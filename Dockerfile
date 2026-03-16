FROM node:22-alpine AS base

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install --omit=dev

COPY . .

RUN npm run build

FROM node:22-alpine AS runtime

WORKDIR /usr/src/app

ENV NODE_ENV=production

COPY --from=base /usr/src/app/package*.json ./
COPY --from=base /usr/src/app/node_modules ./node_modules
COPY --from=base /usr/src/app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/main.js"]

