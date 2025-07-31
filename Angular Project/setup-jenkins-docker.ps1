# Jenkins Docker Setup Script for Windows
# Run this in PowerShell as Administrator

Write-Host "🚀 Setting up Jenkins with Docker..." -ForegroundColor Green

# Check if Docker is installed
try {
    docker --version
    Write-Host "✅ Docker is installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker is not installed. Please install Docker Desktop first." -ForegroundColor Red
    Write-Host "Download from: https://www.docker.com/products/docker-desktop/" -ForegroundColor Yellow
    exit 1
}

# Create Jenkins volume
Write-Host "📁 Creating Jenkins volume..." -ForegroundColor Blue
docker volume create jenkins_home

# Pull Jenkins LTS image
Write-Host "📥 Pulling Jenkins LTS image..." -ForegroundColor Blue
docker pull jenkins/jenkins:lts

# Run Jenkins container
Write-Host "🚀 Starting Jenkins container..." -ForegroundColor Blue
docker run -d `
  --name jenkins `
  -p 8080:8080 `
  -p 50000:50000 `
  -v jenkins_home:/var/jenkins_home `
  -v /var/run/docker.sock:/var/run/docker.sock `
  jenkins/jenkins:lts

# Wait for Jenkins to start
Write-Host "⏳ Waiting for Jenkins to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

# Get initial admin password
Write-Host "🔑 Getting initial admin password..." -ForegroundColor Blue
$adminPassword = docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword

Write-Host "
✅ Jenkins is now running!

🌐 Access Jenkins at: http://localhost:8080

🔑 Initial Admin Password: $adminPassword

📋 Next Steps:
1. Open http://localhost:8080 in your browser
2. Enter the admin password above
3. Install suggested plugins
4. Create your first admin user
5. Follow the Jenkins setup guide

🛑 To stop Jenkins: docker stop jenkins
🚀 To start Jenkins: docker start jenkins
" -ForegroundColor Green

# Open browser automatically (optional)
$openBrowser = Read-Host "Open browser automatically? (y/n)"
if ($openBrowser -eq "y" -or $openBrowser -eq "Y") {
    Start-Process "http://localhost:8080"
} 