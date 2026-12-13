# Build the static site, then serve it with nginx on Cloud Run (SITE.md,
# "The server"). One image serves staging and prod: the service sets GO_HOST.
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
# The nginx image runs envsubst on /etc/nginx/templates/*.template at start
# and writes the result to /etc/nginx/conf.d/. The filter limits it to these
# two names, so nginx's own $uri, $host and the rest stay as they are.
ENV PORT=8080 GO_HOST=go.tandu.me NGINX_ENVSUBST_FILTER='^(PORT|GO_HOST)$'
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
