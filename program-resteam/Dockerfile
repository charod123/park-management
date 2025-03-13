FROM node:16.20

WORKDIR /home/share/app

COPY . .

RUN npm init -y 

RUN npm install fs http url socket.io express path

EXPOSE 8089

EXPOSE 8088

CMD ["node","--max-old-space-size=4096", "js-gateway/server_socketio.js"]

# docker  service create  --replicas 4 --name js-gateway-service js-gateway-v1:latest