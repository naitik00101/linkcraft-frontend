# Multi-stage production build for the LinkCraft Next.js frontend.
# Uses Next.js standalone output so the final image only ships what server.js needs.

FROM node:22-alpine AS deps
WORKDIR /app

# Install dependencies and build the local @linkcraft/contracts workspace package (via postinstall).
COPY package.json package-lock.json ./
COPY contracts ./contracts
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app

# Next.js bakes rewrites into the build output, so API_ORIGIN must be set at build time.
ARG API_ORIGIN=http://localhost:4000
ENV API_ORIGIN=$API_ORIGIN
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build:contracts && npm run build

FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
