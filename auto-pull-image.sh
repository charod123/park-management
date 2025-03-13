#!/bin/bash

# ตั้งค่าชื่อ image และ tag
FRONT_END_IMAGE_NAME="mini-project-preset-frontend"
BACK_END_IMAGE_NAME="mini-project-preset-backend"
TAG="v_1_1"
USERNAME="charod21"


# ติด tag ให้กับ image
echo "Pull image..."
docker pull $USERNAME/$FRONT_END_IMAGE_NAME:$TAG
docker pull $USERNAME/$BACK_END_IMAGE_NAME:$TAG

docker-compose down
docker-compose up -d
echo "Pull And Running completed!"
