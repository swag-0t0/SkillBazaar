# Build Stage
FROM node:20-alpine AS builder

WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .
RUN yarn build

# Production Stage (NGINX)
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html

# Optional: Add custom NGINX config if needed
COPY nginx.conf /etc/nginx/conf.d/default.conf

# COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
