FROM node:22.16.0 AS builder

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source files
COPY . .

# Set build-time environment variables
ARG FRONTEND_APP_PORT
ARG NEXTAUTH_SECRET
ARG NEXT_PUBLIC_API_URL

# Set environment variables for build
ENV NODE_ENV=production
ENV FRONTEND_APP_PORT=${FRONTEND_APP_PORT}
ENV NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}

# Build the Next.js application
RUN npm run build

# Production stage
FROM node:22.16.0-alpine AS production

WORKDIR /app

# Copy only the necessary files from the builder stage
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.ts ./next.config.ts

# Set runtime environment variables
ARG FRONTEND_APP_PORT=3000
ARG NEXTAUTH_SECRET
ARG NEXT_PUBLIC_API_URL

ENV NODE_ENV=production
ENV FRONTEND_APP_PORT=${FRONTEND_APP_PORT}
ENV NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}

# Expose the port the app runs on
EXPOSE ${FRONTEND_APP_PORT}

# Set the command to run the application
CMD ["npm", "run", "start"]




