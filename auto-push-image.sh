# #!/bin/bash

# # ตั้งค่าชื่อ image และ tag
# FRONT_END_IMAGE_NAME="newplatform_new-frontend"
# BACK_END_IMAGE_NAME="newplatform_new-backend"
# TAG="latest"
# USERNAME="charod21"


# echo "Logging into Docker Hub..."
# docker login 

# # ติด tag ให้กับ image
# echo "Build For platform linux/amd64..."
# docker buildx build --platform linux/amd64 -t $FRONT_END_IMAGE_NAME:amd64 --push .
# docker buildx build --platform linux/amd64 -t $BACK_END_IMAGE_NAME:amd64 --push .

# echo "Tagging image..."


# docker tag $FRONT_END_IMAGE_NAME:$TAG $USERNAME/$FRONT_END_IMAGE_NAME:$TAG
# docker tag $BACK_END_IMAGE_NAME:$TAG $USERNAME/$BACK_END_IMAGE_NAME:$TAG

# # Push image ไปยัง Docker Hub
# echo "Pushing image to Docker Hub..."
# docker push $USERNAME/$FRONT_END_IMAGE_NAME:$TAG
# docker push $USERNAME/$BACK_END_IMAGE_NAME:$TAG

# echo "Push completed!"


#!/bin/bash

# ตั้งค่าชื่อ image และ tag
cd ./frontend-preset
npm run build
FRONT_END_IMAGE_NAME="mini-project-preset-frontend"
BACK_END_IMAGE_NAME="mini-project-preset-backend"
TAG="v_1_2"
USERNAME="charod21"

# ล็อกอินเข้า Docker Hub
echo "Logging into Docker Hub..."
# echo "Docker Hub Password: "
# read -s PASSWORD
echo $PASSWORD | docker login
# echo $PASSWORD | docker login --username $USERNAME --password-stdin

# Build และ Push images สำหรับ platform linux/amd64
echo "Building and Pushing for platform linux/amd64..."
# docker buildx build --platform linux/amd64 -t $USERNAME/$FRONT_END_IMAGE_NAME:$TAG --push ../frontend-preset
docker buildx build --platform linux/amd64 -t $USERNAME/$BACK_END_IMAGE_NAME:$TAG --push ../backend-preset

echo "Push completed!"
 