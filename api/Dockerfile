# Use a more secure Node.js base image
FROM node:20-alpine3.19

# Add non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Copy package files
COPY package.json yarn.lock ./

# Install dependencies
RUN yarn install --frozen-lockfile --production \
    && yarn cache clean
    
# Rebuild bcryptjs library
RUN yarn add bcryptjs && yarn install --frozen-lockfile --production    

# Copy the rest of the application
COPY . .

# Set proper permissions
RUN chown -R appuser:appgroup /app

# Switch to non-root user
USER appuser

# Expose backend port
EXPOSE 8800

# Health check
HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8800/health || exit 1

# Start the server
CMD ["yarn", "start"]