# ระบุ base image
FROM node:18.17

# ตั้งค่า directory ที่จะทำงาน
WORKDIR /home/share/backend

# คัดลอกทั้งหมดไฟล์ใน directory ปัจจุบันไปยัง Docker image

COPY . . 

COPY package*.json ./

COPY .env.dev.new /home/share/backend/.env


RUN npm install 

RUN ln -sf /usr/share/zoneinfo/Asia/Bangkok /etc/localtime

# RUN npm run build

# ระบุ port ที่ Docker จะ "ส่งออก" เมื่อ application ทำงาน
EXPOSE 3005

# ระบุ command ที่จะทำงานเมื่อ container ถูกสร้าง
CMD [ "node", "main.js" ]
# docker run --name ptt-web -p 3002:3002 --restart=always -d web-app-sos-patient
# docker run --name web-app-sos-patient -p 3002:3002 --restart=always -d your-node-app 
# docker build -t web-sos-patient .
