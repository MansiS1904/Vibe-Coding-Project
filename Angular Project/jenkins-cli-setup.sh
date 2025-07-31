#!/bin/bash

# Jenkins CLI Plugin Installation Script
# Run this on your Jenkins server if you have CLI access

# Set Jenkins URL and credentials
JENKINS_URL="http://your-jenkins-server:8080"
JENKINS_USER="admin"
JENKINS_TOKEN="your-api-token"

echo "🚀 Installing Jenkins plugins for Angular CI/CD Pipeline..."

# List of required plugins
PLUGINS=(
    "pipeline-stage-view"
    "workflow-aggregator"
    "git"
    "github"
    "github-branch-source"
    "nodejs"
    "ssh-agent"
    "ssh-slaves"
    "htmlpublisher"
    "email-ext"
    "mailer"
    "build-timeout"
    "timestamper"
    "ws-cleanup"
    "junit"
    "cobertura"
    "warnings-ng"
    "blueocean"
)

# Install plugins
for plugin in "${PLUGINS[@]}"; do
    echo "Installing plugin: $plugin"
    java -jar jenkins-cli.jar -s $JENKINS_URL -auth $JENKINS_USER:$JENKINS_TOKEN install-plugin $plugin
done

echo "✅ Plugin installation completed!"
echo "🔄 Restarting Jenkins..."

# Restart Jenkins
java -jar jenkins-cli.jar -s $JENKINS_URL -auth $JENKINS_USER:$JENKINS_TOKEN restart

echo "⏳ Waiting for Jenkins to restart..."
sleep 30

echo "✅ Jenkins setup completed!"
echo "📝 Next: Configure Node.js and Email settings in the web interface" 