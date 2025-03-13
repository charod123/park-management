#!/bin/bash

# ตั้งค่าชื่อ image และ tag
program_resteam_container_ffmpeg=program-resteam-container_ffmpeg
program_resteam_container_socket=program-resteam-container_socket
program_resteam_container_gateway=program-resteam-container_gateway
TAG="latest"
USERNAME="charod21"


# ติด tag ให้กับ image
echo "Pull image..."
docker pull $USERNAME/$program_resteam_container_ffmpeg:$TAG
docker pull $USERNAME/$program_resteam_container_socket:$TAG
docker pull $USERNAME/$program_resteam_container_gateway:$TAG

docker-compose down
docker-compose up -d
echo "Pull And Running completed!"
