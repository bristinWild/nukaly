# Build from the assessment folder: docker build -f server/Dockerfile -t nukaly-assessment .
FROM node:24-slim
WORKDIR /app
COPY server/package.json server/package-lock.json ./server/
RUN cd server && npm ci --omit=dev
COPY *.js *.css *.html *.svg ./
COPY fonts ./fonts
COPY server/*.js ./server/
RUN mkdir /data && chown node /data
USER node
ENV DATABASE=/data/nukaly.db PORT=8080
EXPOSE 8080
CMD ["node", "server/server.js"]
