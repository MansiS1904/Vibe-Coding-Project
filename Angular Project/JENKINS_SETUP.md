# Jenkins Pipeline Setup Guide for Angular Project

This guide provides step-by-step instructions to set up a Jenkins CI/CD pipeline for your Angular user-management-app for the development environment.

## 📋 Prerequisites

### 1. Jenkins Server Requirements
- Jenkins 2.400+ with Pipeline plugin
- Docker (for containerized builds)
- Git integration
- Node.js plugin
- SSH access to deployment server

### 2. Development Server Requirements
- Ubuntu/CentOS server with Nginx
- SSH access for Jenkins
- Sudo privileges for deployment user

## 🚀 Step-by-Step Setup

### Step 1: Configure Jenkins

#### 1.1 Install Required Jenkins Plugins
Navigate to **Manage Jenkins > Plugins** and install:

```
- Pipeline
- Git
- SSH Agent
- NodeJS
- HTML Publisher
- Email Extension Template
- Build Timeout
- Timestamper
```

#### 1.2 Configure Node.js
1. Go to **Manage Jenkins > Tools**
2. Add Node.js installation:
   - **Name**: `Node 18.x`
   - **Version**: `NodeJS 18.20.0`
   - Check "Install automatically"

#### 1.3 Configure Email Notifications
1. Go to **Manage Jenkins > System**
2. Configure **Extended E-mail Notification**:
   - **SMTP server**: `your-smtp-server.com`
   - **Default user e-mail suffix**: `@yourcompany.com`
   - **Default Recipients**: `your-email@company.com`

### Step 2: Set Up SSH Access

#### 2.1 Generate SSH Key Pair
On Jenkins server:
```bash
# Generate SSH key for Jenkins
ssh-keygen -t rsa -b 4096 -C "jenkins@yourcompany.com"
# Save as: /var/lib/jenkins/.ssh/jenkins_dev_key
```

#### 2.2 Configure SSH Key in Jenkins
1. Go to **Manage Jenkins > Credentials**
2. Add new SSH credential:
   - **Kind**: SSH Username with private key
   - **ID**: `dev-server-ssh-key`
   - **Username**: `deploy` (or your deployment user)
   - **Private Key**: Paste the private key content

#### 2.3 Set Up Development Server
On your development server:
```bash
# Create deployment user
sudo useradd -m -s /bin/bash deploy
sudo usermod -aG sudo deploy

# Create SSH directory
sudo mkdir -p /home/deploy/.ssh
sudo chown deploy:deploy /home/deploy/.ssh
sudo chmod 700 /home/deploy/.ssh

# Add Jenkins public key
sudo nano /home/deploy/.ssh/authorized_keys
# Paste the public key content
sudo chown deploy:deploy /home/deploy/.ssh/authorized_keys
sudo chmod 600 /home/deploy/.ssh/authorized_keys

# Create deployment directory
sudo mkdir -p /var/www/user-management-app-dev
sudo chown www-data:www-data /var/www/user-management-app-dev
sudo chmod 755 /var/www/user-management-app-dev
```

### Step 3: Configure Nginx

#### 3.1 Install Nginx
```bash
sudo apt update
sudo apt install nginx
```

#### 3.2 Configure Nginx for Angular
```bash
# Copy the nginx configuration
sudo cp nginx/dev.conf /etc/nginx/sites-available/user-management-app-dev

# Update server_name in the config
sudo nano /etc/nginx/sites-available/user-management-app-dev
# Change 'your-dev-server.com' to your actual domain

# Enable the site
sudo ln -s /etc/nginx/sites-available/user-management-app-dev /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx
```

### Step 4: Create Jenkins Pipeline Job

#### 4.1 Create New Pipeline Job
1. In Jenkins dashboard, click **New Item**
2. Enter name: `user-management-app-dev-pipeline`
3. Select **Pipeline** and click **OK**

#### 4.2 Configure Pipeline
1. **General Settings**:
   - Check "GitHub project" and enter your repository URL
   - Check "Build after other projects are built" (if needed)

2. **Build Triggers**:
   - Check "Poll SCM" with schedule: `H/5 * * * *` (every 5 minutes)
   - Or set up webhook for immediate builds

3. **Pipeline Settings**:
   - **Definition**: Pipeline script from SCM
   - **SCM**: Git
   - **Repository URL**: Your git repository
   - **Credentials**: Add your Git credentials
   - **Branch**: `*/develop` (or your development branch)
   - **Script Path**: `Jenkinsfile`

### Step 5: Configure Environment Variables

#### 5.1 Update Jenkinsfile Variables
Edit the `Jenkinsfile` and update these variables:

```groovy
environment {
    NODE_VERSION = '18.x'
    DEV_SERVER = 'your-dev-server.example.com'  // Your actual server
    DEV_PATH = '/var/www/user-management-app-dev'
    NOTIFICATION_EMAIL = 'your-email@company.com'  // Your email
}
```

#### 5.2 Global Environment Variables (Optional)
In **Manage Jenkins > System > Global Properties**:
```
DEV_SERVER = your-dev-server.example.com
NOTIFICATION_EMAIL = your-email@company.com
```

### Step 6: Set Up Build Agent (Optional - Docker)

#### 6.1 Build Custom Jenkins Agent
```bash
# Build the Docker image for Jenkins agent
cd jenkins/docker
docker build -t jenkins-angular-agent .

# Tag and push to your registry (if using)
docker tag jenkins-angular-agent your-registry/jenkins-angular-agent:latest
docker push your-registry/jenkins-angular-agent:latest
```

#### 6.2 Configure Docker Agent in Pipeline
Update Jenkinsfile to use Docker agent:
```groovy
pipeline {
    agent {
        docker {
            image 'jenkins-angular-agent'
            args '-v /var/run/docker.sock:/var/run/docker.sock'
        }
    }
    // ... rest of pipeline
}
```

### Step 7: Test the Pipeline

#### 7.1 Manual Test
1. Go to your pipeline job
2. Click **Build Now**
3. Monitor the build in **Console Output**

#### 7.2 Verify Each Stage
- ✅ Checkout: Code should be pulled from Git
- ✅ Install Dependencies: `npm ci` should complete
- ✅ Code Quality: Linting and type checking
- ✅ Unit Tests: Tests should run with coverage
- ✅ Build: Angular build should create `dist/` folder
- ✅ Deploy: Files should be deployed to dev server
- ✅ Health Check: Application should be accessible

### Step 8: Configure Webhooks (Recommended)

#### 8.1 GitHub Webhook
1. Go to your GitHub repository **Settings > Webhooks**
2. Add webhook:
   - **Payload URL**: `http://your-jenkins-server/github-webhook/`
   - **Content type**: `application/json`
   - **Events**: Push, Pull request

#### 8.2 Update Jenkins Job
1. In job configuration, **Build Triggers**:
2. Check "GitHub hook trigger for GITScm polling"

## 🔧 Troubleshooting

### Common Issues

#### Build Fails at Dependencies Installation
```bash
# Solution: Clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

#### Chrome/Tests Fail
```bash
# Ensure Chrome is installed on build agent
apt-get update && apt-get install -y google-chrome-stable

# Set Chrome binary path
export CHROME_BIN=/usr/bin/google-chrome
```

#### SSH Connection Issues
```bash
# Test SSH connection manually
ssh -i /path/to/private/key deploy@your-dev-server.com

# Check SSH key permissions
chmod 600 ~/.ssh/jenkins_dev_key
chmod 700 ~/.ssh
```

#### Nginx Configuration Issues
```bash
# Test nginx configuration
sudo nginx -t

# Check nginx logs
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/user-management-app-dev.error.log
```

### Performance Optimization

#### 1. Enable Build Caching
Add to Jenkinsfile:
```groovy
options {
    buildDiscarder(logRotator(numToKeepStr: '10'))
    timeout(time: 20, unit: 'MINUTES')
    skipStagesAfterUnstable()
}
```

#### 2. Parallel Builds
Utilize parallel stages in Jenkinsfile for faster builds.

#### 3. Build Agent Scaling
Configure multiple build agents for concurrent builds.

## 📊 Monitoring and Alerts

### Health Checks
- Application: `http://your-dev-server.com/health`
- Build info: `http://your-dev-server.com/build-info`

### Email Notifications
- Success: Deployment completion
- Failure: Build failures with logs
- Unstable: Security vulnerabilities found

### Logs
- Jenkins build logs: Available in Jenkins UI
- Application logs: `/var/log/nginx/user-management-app-dev.access.log`
- Error logs: `/var/log/nginx/user-management-app-dev.error.log`

## 🔐 Security Best Practices

1. **SSH Keys**: Use dedicated keys for Jenkins with limited permissions
2. **Secrets Management**: Store sensitive data in Jenkins credentials
3. **Network Security**: Restrict Jenkins and dev server access
4. **User Permissions**: Use principle of least privilege
5. **Regular Updates**: Keep Jenkins and plugins updated

## 📝 Next Steps

1. **Add Staging Environment**: Copy dev pipeline for staging
2. **Production Pipeline**: Create production deployment with approvals
3. **Automated Testing**: Add integration and e2e tests
4. **Security Scanning**: Integrate SAST/DAST tools
5. **Performance Testing**: Add performance benchmarks

## 🆘 Support

For issues with this pipeline setup:
1. Check Jenkins logs for detailed error messages
2. Verify all prerequisites are met
3. Test individual stages manually
4. Contact your DevOps team for infrastructure issues

---

**Happy Building! 🚀** 