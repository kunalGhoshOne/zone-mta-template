FROM node:20

WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./

# Install all dependencies (including dev dependencies if needed)
RUN npm install

# Create symlink for plugins to resolve core plugins correctly
RUN mkdir -p /app/node_modules/@zone-eu/plugins && \
    ln -s /app/node_modules/@zone-eu/zone-mta/plugins/core /app/node_modules/@zone-eu/plugins/core

# Copy the rest of the application
COPY . .

CMD [ "npm" ,"start" ]