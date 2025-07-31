# Jenkins Setup Checklist

## Phase 1: Jenkins Setup Progress Tracker

### ✅ Step 1.1: Install Required Plugins
- [ ] Access Jenkins Plugin Manager (Manage Jenkins → Plugins)
- [ ] Install Pipeline plugins
  - [ ] Pipeline
  - [ ] Pipeline: Stage View
  - [ ] Blue Ocean (optional)
- [ ] Install Source Control plugins
  - [ ] Git
  - [ ] GitHub
  - [ ] GitHub Branch Source
- [ ] Install Build Tools
  - [ ] NodeJS
  - [ ] SSH Agent
  - [ ] SSH Build Agents
- [ ] Install Reporting & Notifications
  - [ ] HTML Publisher
  - [ ] Email Extension Template
  - [ ] Mailer
  - [ ] Build Timeout
  - [ ] Timestamper
  - [ ] Workspace Cleanup
- [ ] Install Testing & Quality
  - [ ] JUnit
  - [ ] Cobertura
  - [ ] Warnings Next Generation
- [ ] Restart Jenkins after installation

### ✅ Step 1.2: Configure Node.js
- [ ] Access Global Tool Configuration
- [ ] Add Node.js installation
- [ ] Set name as "Node 18.x"
- [ ] Select NodeJS 18.20.0 (or latest 18.x)
- [ ] Enable "Install automatically"
- [ ] Save configuration

### ✅ Step 1.3: Configure Email Notifications
- [ ] Access System Configuration
- [ ] Configure SMTP settings
- [ ] Set default email suffix
- [ ] Test email configuration
- [ ] Configure Extended E-mail Notification
- [ ] Save configuration

## Verification Steps
- [ ] All plugins installed successfully
- [ ] Node.js tool configured
- [ ] Email notifications working
- [ ] Jenkins ready for pipeline creation

## Next Phase
- [ ] Ready to proceed to Phase 2: SSH & Server Setup

---
**Notes:**
- Plugin installation may take 5-10 minutes
- Restart Jenkins after plugin installation
- Test email configuration before proceeding 