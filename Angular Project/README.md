# User Management System

A comprehensive Angular application for managing users with authentication, role-based access control, and theme switching capabilities.

## 🚀 Features

### Core Functionality
- **User Authentication**: Login system with demo accounts
- **User Management**: Add, update, delete, and view users
- **Role-based Access Control**: Admin, Moderator, and User roles
- **User Search & Filtering**: Search by name, email, or username
- **Theme Switching**: Light and dark theme support
- **Responsive Design**: Mobile-friendly interface

### User Roles & Permissions
- **Admin**: Full access to all features including user deletion
- **Moderator**: Can manage users but with limited permissions
- **User**: Can view dashboard but cannot manage other users

### Demo Accounts
Use these credentials to test different user roles:

| Role | Username | Password | Description |
|------|----------|----------|-------------|
| Admin | `admin` | `admin123` | Full system access |
| Moderator | `jane_smith` | `password123` | User management access |
| User | `john_doe` | `password123` | Dashboard view only |

## 🛠️ Technology Stack

- **Frontend**: Angular 17
- **Styling**: SCSS with CSS Custom Properties
- **State Management**: RxJS with Services
- **Forms**: Reactive Forms with validation
- **Routing**: Angular Router with guards
- **Data**: In-memory data service (simulated backend)

## 📁 Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── login/                 # Login & registration
│   │   ├── dashboard/             # Dashboard with statistics
│   │   ├── navigation/            # Navigation bar
│   │   ├── user-list/            # User listing with CRUD
│   │   ├── add-user/             # Add new user form
│   │   └── edit-user/            # Edit user form
│   ├── services/
│   │   ├── auth.service.ts       # Authentication logic
│   │   ├── user.service.ts       # User data management
│   │   └── theme.service.ts      # Theme switching
│   ├── models/
│   │   └── user.model.ts         # User interfaces & types
│   ├── guards/
│   │   └── auth.guard.ts         # Route protection
│   ├── app-routing.module.ts     # Application routes
│   └── app.module.ts             # Main module
├── styles.scss                   # Global styles & themes
└── index.html                    # Main HTML file
```

## 🎨 Theme System

The application supports both light and dark themes:

### Light Theme
- Clean, professional appearance
- Light backgrounds with dark text
- Blue primary color scheme

### Dark Theme
- Modern dark interface
- Dark backgrounds with light text
- Adjusted color contrasts for accessibility

### Theme Toggle
- Click the theme button (🌙/☀️) in the navigation or login page
- Automatic system preference detection
- Theme preference saved in localStorage

## 📊 Dashboard Features

- **User Statistics**: Total, active, inactive users by role
- **Role Distribution Chart**: Visual representation of user roles
- **Recent Users**: List of newly added users
- **Quick Actions**: Easy access to user management features
- **User Profile**: Current user information and permissions

## 👥 User Management

### User List
- **Search**: Find users by name, email, or username
- **Filtering**: Filter by role (Admin, Moderator, User) and status
- **Pagination**: Navigate through large user lists
- **Actions**: Edit, delete, or toggle user status

### Add User
- **Form Validation**: Real-time validation with error messages
- **Role Assignment**: Set user role during creation
- **Duplicate Prevention**: Checks for existing usernames/emails

### Edit User
- **Update Information**: Modify user details and roles
- **Status Management**: Activate or deactivate users
- **Permission Checks**: Role-based edit restrictions

## 🔐 Security Features

### Authentication
- Session management with localStorage
- Mock JWT token implementation
- Automatic session validation
- Protected routes with AuthGuard

### Authorization
- Role-based access control
- Component-level permission checks
- Route-level protection
- Action-based restrictions

## 📱 Responsive Design

The application is fully responsive and works on:
- **Desktop**: Full-featured interface
- **Tablet**: Adapted layout with touch-friendly controls
- **Mobile**: Mobile-optimized navigation and forms

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd user-management-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:4200`

### Demo Login
Use any of the demo accounts listed above to explore the application features.

## 🎯 Usage Guide

### For Regular Users
1. Login with user credentials
2. View dashboard statistics
3. Access profile information
4. Toggle between light/dark themes

### For Moderators
1. Login with moderator credentials
2. Access user management features
3. Add and edit users
4. View comprehensive user lists

### For Administrators
1. Login with admin credentials
2. Full access to all features
3. Delete users (except other admins)
4. Manage user roles and permissions

## 🔧 Development

### Available Scripts
- `npm start`: Start development server
- `npm build`: Build for production
- `npm test`: Run unit tests
- `npm lint`: Run code linting

### Key Services

#### AuthService
- Handles user authentication
- Manages user sessions
- Provides role-based authorization

#### UserService
- In-memory user data management
- CRUD operations with simulated API delays
- User search and filtering

#### ThemeService
- Light/dark theme switching
- System preference detection
- Theme persistence

## 🎨 Customization

### Themes
Modify theme colors in `src/styles.scss`:
```scss
:root {
  --primary-color: #your-color;
  --secondary-color: #your-color;
  // ... other theme variables
}
```

### Adding New Roles
1. Update `UserRole` enum in `user.model.ts`
2. Add role checks in `AuthService`
3. Update component permission logic
4. Add appropriate styling

## 📝 API Simulation

The application uses in-memory services to simulate a real backend:

- **Realistic Delays**: API calls include simulated network delays
- **Error Handling**: Proper error responses and handling
- **Data Persistence**: Data persists during the session
- **Validation**: Server-side validation simulation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🔗 Demo

Experience the live application with the provided demo accounts to explore all features and capabilities.

---

**Note**: This is a demonstration application with simulated backend functionality. For production use, replace the in-memory services with actual API integrations. 