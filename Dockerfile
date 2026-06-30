# Stage 1: Install dependencies
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

COPY .env ./.env

# Install yarn if not already included in the base image
RUN apk add --no-cache yarn

# Copy package files
COPY package.json yarn.lock ./

# Install dependencies
RUN yarn install --frozen-lockfile

COPY . .
RUN yarn build

# Stage 2: Build the application
FROM node:20-alpine

WORKDIR /usr/src/app

RUN apk add --no-cache curl

# Copy only the necessary files from the builder stage
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/package.json ./package.json
COPY --from=builder /usr/src/app/dist ./dist
COPY . .

COPY .env .env

# Add the entrypoint script
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 3000

ENTRYPOINT ["docker-entrypoint.sh"]
