# Jenkins Agent with Node.js and Chrome for Angular builds
FROM jenkins/agent:latest

# Switch to root user to install packages
USER root

# Install Node.js 18.x
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash - \
    && apt-get install -y nodejs

# Install Chrome for headless testing
RUN wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | apt-key add - \
    && echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google.list \
    && apt-get update \
    && apt-get install -y google-chrome-stable \
    && rm -rf /var/lib/apt/lists/*

# Install additional tools
RUN apt-get update && apt-get install -y \
    git \
    curl \
    tar \
    gzip \
    openssh-client \
    && rm -rf /var/lib/apt/lists/*

# Install global npm packages
RUN npm install -g @angular/cli@17

# Switch back to jenkins user
USER jenkins

# Set environment variables
ENV CHROME_BIN=/usr/bin/google-chrome
ENV NODE_ENV=development 