# syntax=docker/dockerfile:1

FROM node:24-slim AS build
WORKDIR /app
# sharp draws the /og/*.png share images with system fonts; the slim image has none
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates fontconfig fonts-dejavu-core \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# .git is not in the build context, so the footer's commit comes from this argument
ARG GITHUB_SHA=""
ENV GITHUB_SHA=$GITHUB_SHA ASTRO_TELEMETRY_DISABLED=1
RUN npm run build

FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO /dev/null http://127.0.0.1/ || exit 1
