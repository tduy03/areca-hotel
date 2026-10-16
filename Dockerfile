# syntax=docker/dockerfile:1
# Stage 1: Build
FROM node:24-alpine AS builder
WORKDIR /app
COPY package.json yarn.lock ./
RUN --mount=type=cache,target=/usr/local/share/.cache/yarn \
    yarn install --prefer-offline
COPY . .
ARG VITE_APP_API_DNS
ENV VITE_APP_API_DNS=$VITE_APP_API_DNS
RUN yarn build

# Stage 2: Serve
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]