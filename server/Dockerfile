FROM node:24-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --chown=node:node package.json server.mjs pair-api.mjs sqlite-bucket.mjs provision.mjs backup.mjs planner-model.cjs planner-v2-api.mjs travel-providers.mjs weather-provider.mjs map-provider.mjs map-locations.mjs ledger-model.cjs ./
COPY --chown=node:node web ./web
RUN mkdir -p /data && chown node:node /data
USER node
EXPOSE 8787
CMD ["node","server.mjs"]
