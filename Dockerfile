# syntax=docker/dockerfile:1
# COPY --exclude needs Dockerfile 1.19, which is newer than the one built into the server's Docker

# Production dependencies get their own stage, so the final image can reuse the
# node_modules layer from cache whenever package*.json hasn't changed
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev

# Use a Node.js Alpine image for the builder stage
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
# The static files and the Bulánci map images make up nearly all of the sources by size and
# rarely change, so each gets a layer of its own that stays cached when only the rest changes
COPY static static/
COPY src/data/bulanci-map-sorter/maps_images src/data/bulanci-map-sorter/maps_images/
COPY --exclude=static --exclude=src/data/bulanci-map-sorter/maps_images . .
# Persist enhanced-img's processed images between builds, otherwise every deploy re-resizes all of them.
# After the build, remove what the final image doesn't need from it, so that it isn't copied on every deploy:
#   - the server's own copy of the assets, as it only ever reads them from build/client
#   - the static files, which the final image takes from static/ itself
RUN --mount=type=cache,target=/app/node_modules/.cache npm run build \
    && rm -rf build/server/_app/immutable/assets \
    && for file in static/*; do rm -rf "build/client/${file#static/}"; done

# Use another Node.js Alpine image for the final stage
FROM node:22-alpine
WORKDIR /app
# Ordered from least to most frequently changing, so the build output (which changes
# on every deploy) doesn't invalidate the layers before it
COPY --from=deps /app/node_modules node_modules/
COPY package.json .
COPY scripts/build_asset_index.ts scripts/
# The static files, where the build would have put them. Unlike the rest of the build,
# this layer is reused until static/ changes
COPY static build/client/
COPY --from=builder /app/build build/
EXPOSE 3000
ENV NODE_ENV=production
ENV ASSET_INDEX_DIR=/data/asset-index
CMD [ "node", "build" ]
