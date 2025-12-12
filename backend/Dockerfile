# Use Node.js LTS version
FROM node:22-alpine

RUN npm install -g npm@latest

# Set working directory
WORKDIR /webapp

# Create uploads directories
RUN mkdir -p uploads/csv uploads/organization-logos

# Expose the application port
EXPOSE 3006

# Set environment to production
ENV NODE_ENV=production

# Start the application
CMD ["sh", "-c", "npm install && npm run init && npm run start"]
