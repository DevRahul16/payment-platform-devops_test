# Use lightweight Node.js image
FROM node:18-alpine

# Set working directory inside container
WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install production dependencies only
RUN npm install --only=production

# Copy application code
COPY index.js .

# Expose wallet service port
EXPOSE 3001

# Start wallet service
CMD ["node", "index.js"]

