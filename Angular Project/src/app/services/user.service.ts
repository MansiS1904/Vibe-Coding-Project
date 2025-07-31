import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { User, CreateUserRequest, UpdateUserRequest, UserRole, ApiResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private users: User[] = [
    {
      id: 1,
      username: 'admin',
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
      isActive: true,
      createdAt: new Date('2023-01-01'),
      lastLogin: new Date()
    },
    {
      id: 2,
      username: 'john_doe',
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: UserRole.USER,
      isActive: true,
      createdAt: new Date('2023-02-15'),
      lastLogin: new Date('2024-01-10')
    },
    {
      id: 3,
      username: 'jane_smith',
      email: 'jane.smith@example.com',
      firstName: 'Jane',
      lastName: 'Smith',
      role: UserRole.MODERATOR,
      isActive: true,
      createdAt: new Date('2023-03-20'),
      lastLogin: new Date('2024-01-12')
    },
    {
      id: 4,
      username: 'bob_wilson',
      email: 'bob.wilson@example.com',
      firstName: 'Bob',
      lastName: 'Wilson',
      role: UserRole.USER,
      isActive: false,
      createdAt: new Date('2023-04-10'),
      lastLogin: new Date('2023-12-01')
    },
    {
      id: 5,
      username: 'alice_brown',
      email: 'alice.brown@example.com',
      firstName: 'Alice',
      lastName: 'Brown',
      role: UserRole.USER,
      isActive: true,
      createdAt: new Date('2023-05-05'),
      lastLogin: new Date('2024-01-11')
    }
  ];

  private usersSubject = new BehaviorSubject<User[]>(this.users);
  public users$ = this.usersSubject.asObservable();

  private nextId = 6;

  constructor() {}

  // Get all users
  getAllUsers(): Observable<ApiResponse<User[]>> {
    return of({
      success: true,
      data: [...this.users],
      message: 'Users retrieved successfully'
    }).pipe(delay(500)); // Simulate API delay
  }

  // Get user by ID
  getUserById(id: number): Observable<ApiResponse<User>> {
    const user = this.users.find(u => u.id === id);
    
    if (user) {
      return of({
        success: true,
        data: { ...user },
        message: 'User found'
      }).pipe(delay(300));
    } else {
      return throwError(() => ({
        success: false,
        error: 'User not found'
      }));
    }
  }

  // Get user by username
  getUserByUsername(username: string): Observable<ApiResponse<User>> {
    const user = this.users.find(u => u.username === username);
    
    if (user) {
      return of({
        success: true,
        data: { ...user },
        message: 'User found'
      }).pipe(delay(300));
    } else {
      return throwError(() => ({
        success: false,
        error: 'User not found'
      }));
    }
  }

  // Create new user
  createUser(createRequest: CreateUserRequest): Observable<ApiResponse<User>> {
    // Check if username or email already exists
    const existingUser = this.users.find(u => 
      u.username === createRequest.username || u.email === createRequest.email
    );

    if (existingUser) {
      return throwError(() => ({
        success: false,
        error: 'Username or email already exists'
      }));
    }

    const newUser: User = {
      id: this.nextId++,
      username: createRequest.username,
      email: createRequest.email,
      firstName: createRequest.firstName,
      lastName: createRequest.lastName,
      role: createRequest.role,
      isActive: true,
      createdAt: new Date(),
      lastLogin: undefined
    };

    this.users.push(newUser);
    this.usersSubject.next([...this.users]);

    return of({
      success: true,
      data: { ...newUser },
      message: 'User created successfully'
    }).pipe(delay(500));
  }

  // Update user
  updateUser(updateRequest: UpdateUserRequest): Observable<ApiResponse<User>> {
    const userIndex = this.users.findIndex(u => u.id === updateRequest.id);

    if (userIndex === -1) {
      return throwError(() => ({
        success: false,
        error: 'User not found'
      }));
    }

    // Check if username or email already exists (excluding current user)
    if (updateRequest.username || updateRequest.email) {
      const existingUser = this.users.find(u => 
        u.id !== updateRequest.id && 
        (u.username === updateRequest.username || u.email === updateRequest.email)
      );

      if (existingUser) {
        return throwError(() => ({
          success: false,
          error: 'Username or email already exists'
        }));
      }
    }

    const updatedUser: User = {
      ...this.users[userIndex],
      ...updateRequest
    };

    this.users[userIndex] = updatedUser;
    this.usersSubject.next([...this.users]);

    return of({
      success: true,
      data: { ...updatedUser },
      message: 'User updated successfully'
    }).pipe(delay(500));
  }

  // Delete user
  deleteUser(id: number): Observable<ApiResponse<void>> {
    const userIndex = this.users.findIndex(u => u.id === id);

    if (userIndex === -1) {
      return throwError(() => ({
        success: false,
        error: 'User not found'
      }));
    }

    // Prevent deletion of admin user
    if (this.users[userIndex].role === UserRole.ADMIN) {
      return throwError(() => ({
        success: false,
        error: 'Cannot delete admin user'
      }));
    }

    this.users.splice(userIndex, 1);
    this.usersSubject.next([...this.users]);

    return of({
      success: true,
      message: 'User deleted successfully'
    }).pipe(delay(500));
  }

  // Search users
  searchUsers(searchTerm: string): Observable<ApiResponse<User[]>> {
    const searchResults = this.users.filter(user =>
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return of({
      success: true,
      data: searchResults,
      message: `Found ${searchResults.length} users`
    }).pipe(delay(300));
  }

  // Get users by role
  getUsersByRole(role: UserRole): Observable<ApiResponse<User[]>> {
    const filteredUsers = this.users.filter(user => user.role === role);

    return of({
      success: true,
      data: filteredUsers,
      message: `Found ${filteredUsers.length} users with role ${role}`
    }).pipe(delay(300));
  }

  // Toggle user active status
  toggleUserStatus(id: number): Observable<ApiResponse<User>> {
    const userIndex = this.users.findIndex(u => u.id === id);

    if (userIndex === -1) {
      return throwError(() => ({
        success: false,
        error: 'User not found'
      }));
    }

    this.users[userIndex].isActive = !this.users[userIndex].isActive;
    this.usersSubject.next([...this.users]);

    return of({
      success: true,
      data: { ...this.users[userIndex] },
      message: `User ${this.users[userIndex].isActive ? 'activated' : 'deactivated'} successfully`
    }).pipe(delay(500));
  }
} 