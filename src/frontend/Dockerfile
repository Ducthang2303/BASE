# Build từ repo root; APP_PATH là đường dẫn project tính từ src/.
FROM node:26-alpine AS build
ARG APP_PATH
WORKDIR /repo
COPY src/ src/
RUN cd src && npm ci && npm run build -w ${APP_PATH}

FROM nginx:alpine
ARG APP_PATH
COPY src/frontend/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /repo/src/${APP_PATH}/dist /usr/share/nginx/html
