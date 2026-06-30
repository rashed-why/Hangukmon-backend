#!/bin/sh

set -e  # Exit on any error

echo "Starting entrypoint..."

# Display current environment
echo "🌱 Environment: $APP_ENV"
echo "🗄️  DB_TYPE: $DB_TYPE"

# Build & run migrations
echo "📦 Building app..."
yarn build

echo "🧬 Running migrations..."
yarn run migration:run

echo "🚀 Launching app..."
exec ${APP_COMMAND:-yarn start:prod}