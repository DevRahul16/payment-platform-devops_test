# Lightweight Node.js image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install production dependencies
RUN npm install --only=production

# Copy app source code
COPY index.js .

# Expose payment service port
EXPOSE 3002

# Start payment service
CMD ["node", "index.js"]

