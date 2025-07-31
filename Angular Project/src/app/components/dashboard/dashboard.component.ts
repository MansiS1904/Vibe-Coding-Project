import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { User, UserRole, AuthUser } from '../../models/user.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  currentUser: AuthUser | null = null;
  users: User[] = [];
  isLoading = true;
  
  // Statistics
  totalUsers = 0;
  activeUsers = 0;
  inactiveUsers = 0;
  adminUsers = 0;
  moderatorUsers = 0;
  regularUsers = 0;
  recentUsers: User[] = [];
  
  private destroy$ = new Subject<void>();

  constructor(
    public authService: AuthService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDashboardData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadDashboardData(): void {
    this.userService.getAllUsers()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.users = response.data;
            this.calculateStatistics();
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading dashboard data:', error);
          this.isLoading = false;
        }
      });
  }

  private calculateStatistics(): void {
    this.totalUsers = this.users.length;
    this.activeUsers = this.users.filter(user => user.isActive).length;
    this.inactiveUsers = this.users.filter(user => !user.isActive).length;
    this.adminUsers = this.users.filter(user => user.role === UserRole.ADMIN).length;
    this.moderatorUsers = this.users.filter(user => user.role === UserRole.MODERATOR).length;
    this.regularUsers = this.users.filter(user => user.role === UserRole.USER).length;
    
    // Get 5 most recent users
    this.recentUsers = this.users
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }

  get canManageUsers(): boolean {
    return this.authService.canManageUsers();
  }

  get userName(): string {
    return this.authService.getUserFullName();
  }

  get currentUserRole(): string {
    return this.currentUser?.role || '';
  }

  getStatusBadgeClass(isActive: boolean): string {
    return isActive ? 'status-active' : 'status-inactive';
  }

  getRoleBadgeClass(role: UserRole): string {
    switch (role) {
      case UserRole.ADMIN:
        return 'role-admin';
      case UserRole.MODERATOR:
        return 'role-moderator';
      case UserRole.USER:
        return 'role-user';
      default:
        return 'role-user';
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatDateTime(date: Date): string {
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  refreshData(): void {
    this.isLoading = true;
    this.loadDashboardData();
  }
} 