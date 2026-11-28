# Build Stage
FROM node:20-alpine AS builder

WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .

ARG VITE_SERVER_URL=http://localhost:8800
ARG VITE_GOOGLE_CLIENT_ID
ARG VITE_UPLOAD_LINK
ARG VITE_PDF_UPLOAD_LINK
ARG VITE_CLOUDINARY_CLOUD_NAME
ARG VITE_CLOUDINARY_UPLOAD_PRESET

ENV VITE_SERVER_URL=$VITE_SERVER_URL \
    VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID \
    VITE_UPLOAD_LINK=$VITE_UPLOAD_LINK \
    VITE_PDF_UPLOAD_LINK=$VITE_PDF_UPLOAD_LINK \
    VITE_CLOUDINARY_CLOUD_NAME=$VITE_CLOUDINARY_CLOUD_NAME \
    VITE_CLOUDINARY_UPLOAD_PRESET=$VITE_CLOUDINARY_UPLOAD_PRESET

RUN yarn build

# Production Stage (NGINX)
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html

# Custom NGINX SPA routing & asset caching
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
