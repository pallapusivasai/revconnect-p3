# Build stage
FROM node:18 as build

WORKDIR /app
COPY package.json .
RUN npm install

COPY . .
RUN npm run build --prod

# Production stage
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontend/ /usr/share/nginx/html/

EXPOSE 80
