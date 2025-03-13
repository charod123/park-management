FROM node:16.14.1

WORKDIR /home/share/live-view

RUN apt-get update && apt-get install -y ffmpeg

COPY package*.json ./

# ติดตั้ง dependencies โดยใช้ bun
RUN npm install

COPY . .

EXPOSE 3007

# CMD ["node", "prod_1_c.js"]

CMD ["node", "prod_1_oli.js"]

# docker build -t bun-runtime-restraming-v1:latest .
