# Development Dockerfile for Vite React app
FROM node:22-alpine

RUN npm install -g npm@latest

WORKDIR /webapp

# Copy package files
COPY ./frontend/package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application
COPY ./frontend/ ./

# Expose Vite dev server port
EXPOSE 5173

# Start development server with host binding for Docker
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]