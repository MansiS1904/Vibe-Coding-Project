import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { delay, map, tap } from 'rxjs/operators';
import { LoginRequest, LoginResponse, AuthUser, UserRole } from '../models/user.model';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<AuthUser | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  public isLoggedIn$ = this.isLoggedInSubject.asObservable();

  // Mock password storage (in real app, this would be handled by backend)
  private userPasswords: { [username: string]: string } = {
    'admin': 'admin123',
    'john_doe': 'password123',
    'jane_smith': 'password123',
    'bob_wilson': 'password123',
    'alice_brown': 'password123'
  };

  constructor(private userService: UserService) {
    // Check if user is already logged in (from localStorage)
    this.checkExistingLogin();
  }

  login(loginRequest: LoginRequest): Observable<LoginResponse> {
    const { username, password } = loginRequest;

    // Check if password matches
    if (this.userPasswords[username] !== password) {
      return throwError(() => ({
        user: null,
        token: '',
        success: false,
        message: 'Invalid username or password'
      }));
    }

    // Get user details
    return this.userService.getUserByUsername(username).pipe(
      delay(1000), // Simulate network delay
      map(response => {
        if (response.success && response.data) {
          const user = response.data;
          
          // Check if user is active
          if (!user.isActive) {
            throw {
              user: null,
              token: '',
              success: false,
              message: 'Account is deactivated'
            };
          }

          // Create auth user object
          const authUser: AuthUser = {
            id: user.id,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role
          };

          // Generate mock JWT token
          const token = this.generateMockToken(authUser);

          // Update login timestamp
          this.updateLastLogin(user.id);

          // Store in localStorage
          localStorage.setItem('authUser', JSON.stringify(authUser));
          localStorage.setItem('authToken', token);

          // Update subjects
          this.currentUserSubject.next(authUser);
          this.isLoggedInSubject.next(true);

          return {
            user,
            token,
            success: true,
            message: 'Login successful'
          };
        } else {
          throw {
            user: null,
            token: '',
            success: false,
            message: 'User not found'
          };
        }
      })
    );
  }

  logout(): void {
    // Clear localStorage
    localStorage.removeItem('authUser');
    localStorage.removeItem('authToken');

    // Update subjects
    this.currentUserSubject.next(null);
    this.isLoggedInSubject.next(false);
  }

  register(username: string, email: string, firstName: string, lastName: string, password: string): Observable<LoginResponse> {
    // Add password to mock storage
    this.userPasswords[username] = password;

    // Create user through UserService
    return this.userService.createUser({
      username,
      email,
      firstName,
      lastName,
      password,
      role: UserRole.USER
    }).pipe(
      delay(1000),
      map(response => {
        if (response.success && response.data) {
          const user = response.data;
          
          const authUser: AuthUser = {
            id: user.id,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role
          };

          const token = this.generateMockToken(authUser);

          // Store in localStorage
          localStorage.setItem('authUser', JSON.stringify(authUser));
          localStorage.setItem('authToken', token);

          // Update subjects
          this.currentUserSubject.next(authUser);
          this.isLoggedInSubject.next(true);

          return {
            user,
            token,
            success: true,
            message: 'Registration successful'
          };
        } else {
          throw {
            user: null,
            token: '',
            success: false,
            message: response.error || 'Registration failed'
          };
        }
      })
    );
  }

  getCurrentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  isLoggedIn(): boolean {
    return this.isLoggedInSubject.value;
  }

  hasRole(role: UserRole): boolean {
    const user = this.getCurrentUser();
    return user ? user.role === role : false;
  }

  hasAnyRole(roles: UserRole[]): boolean {
    const user = this.getCurrentUser();
    return user ? roles.includes(user.role) : false;
  }

  isAdmin(): boolean {
    return this.hasRole(UserRole.ADMIN);
  }

  isModerator(): boolean {
    return this.hasRole(UserRole.MODERATOR);
  }

  canManageUsers(): boolean {
    return this.hasAnyRole([UserRole.ADMIN, UserRole.MODERATOR]);
  }

  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  getUserFullName(): string {
    const user = this.getCurrentUser();
    return user ? `${user.firstName} ${user.lastName}` : '';
  }

  private checkExistingLogin(): void {
    try {
      const authUserJson = localStorage.getItem('authUser');
      const authToken = localStorage.getItem('authToken');

      if (authUserJson && authToken) {
        const authUser: AuthUser = JSON.parse(authUserJson);
        
        // Verify token is still valid (in real app, you'd verify with backend)
        if (this.isTokenValid(authToken)) {
          this.currentUserSubject.next(authUser);
          this.isLoggedInSubject.next(true);
        } else {
          this.logout();
        }
      }
    } catch (error) {
      console.error('Error checking existing login:', error);
      this.logout();
    }
  }

  private generateMockToken(user: AuthUser): string {
    // Generate a mock JWT token (in real app, this would come from backend)
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
      sub: user.id,
      username: user.username,
      role: user.role,
      iat: Date.now(),
      exp: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
    }));
    const signature = btoa('mock_signature');
    
    return `${header}.${payload}.${signature}`;
  }

  private isTokenValid(token: string): boolean {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return false;

      const payload = JSON.parse(atob(parts[1]));
      return payload.exp > Date.now();
    } catch {
      return false;
    }
  }

  private updateLastLogin(userId: number): void {
    // Update the user's last login timestamp
    this.userService.updateUser({
      id: userId,
      lastLogin: new Date()
    } as any).subscribe();
  }
} 