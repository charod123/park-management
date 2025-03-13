# ตั้งค่าชื่อ image และ tag
program_resteam_container_ffmpeg=program-resteam-container_ffmpeg
program_resteam_container_socket=program-resteam-container_socket
program_resteam_container_gateway=program-resteam-container_gateway
TAG="latest"
USERNAME="charod21"


# ล็อกอินเข้า Docker Hub
echo "Logging into Docker Hub..."
# echo "Docker Hub Password: "
# read -s PASSWORD
echo $PASSWORD | docker login 
# echo $PASSWORD | docker login --username $USERNAME --password-stdin

# Build และ Push images สำหรับ platform linux/amd64
echo "Building and Pushing for platform linux/amd64..."

docker buildx build --platform linux/amd64 -t $USERNAME/$program_resteam_container_ffmpeg:$TAG -f Dockerfile.ffmepg --push .
docker buildx build --platform linux/amd64 -t $USERNAME/$program_resteam_container_socket:$TAG -f Dockerfile.socket --push .
docker buildx build --platform linux/amd64 -t $USERNAME/$program_resteam_container_gateway:$TAG -f Dockerfile.gateway --push .


echo "Push completed!"