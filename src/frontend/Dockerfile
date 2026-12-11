# Build một app: docker build --build-arg APP=congdn-web src/frontend
FROM node:26-alpine AS build
ARG APP
WORKDIR /src
COPY . .
RUN npm ci && npm run build -w apps/${APP}

FROM nginx:alpine
ARG APP
# Origin của gateway và Keycloak cho CSP; bắt buộc truyền khi chạy (xem docker-compose.yml).
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /src/apps/${APP}/dist /usr/share/nginx/html
