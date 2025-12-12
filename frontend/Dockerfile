# Development Dockerfile for Vite React app
FROM node:22-alpine

RUN npm install -g npm@latest

WORKDIR /webapp

# Expose Vite dev server port
EXPOSE 5173

# Start development server
# Set environment to production
#ENV NODE_ENV=production

# Start the application
CMD ["sh", "-c", "npm install && npm run dev"]