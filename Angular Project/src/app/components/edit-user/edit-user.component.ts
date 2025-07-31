import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { User, UserRole } from '../../models/user.model';

@Component({
  selector: 'app-edit-user',
  templateUrl: './edit-user.component.html',
  styleUrls: ['./edit-user.component.scss']
})
export class EditUserComponent implements OnInit, OnDestroy {
  userForm: FormGroup;
  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';
  
  currentUser: User | null = null;
  userId: number = 0;
  userRoles = Object.values(UserRole);
  
  private destroy$ = new Subject<void>();

  constructor(
    private formBuilder: FormBuilder,
    private userService: UserService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.userForm = this.createUserForm();
  }

  ngOnInit(): void {
    // Check if user has permission to edit users
    if (!this.authService.canManageUsers()) {
      this.router.navigate(['/dashboard']);
      return;
    }

    // Get user ID from route parameters
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      this.userId = +params['id'];
      if (this.userId) {
        this.loadUser();
      } else {
        this.errorMessage = 'Invalid user ID';
        this.isLoading = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createUserForm(): FormGroup {
    return this.formBuilder.group({
      username: ['', [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-zA-Z0-9_]+$/)]],
      email: ['', [Validators.required, Validators.email]],
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-Z\s]+$/)]],
      lastName: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-Z\s]+$/)]],
      role: ['', [Validators.required]],
      isActive: [true]
    });
  }

  private loadUser(): void {
    this.userService.getUserById(this.userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.currentUser = response.data;
            this.populateForm();
          } else {
            this.errorMessage = 'User not found';
          }
          this.isLoading = false;
        },
        error: (error) => {
          this.errorMessage = 'Failed to load user details';
          this.isLoading = false;
        }
      });
  }

  private populateForm(): void {
    if (this.currentUser) {
      this.userForm.patchValue({
        username: this.currentUser.username,
        email: this.currentUser.email,
        firstName: this.currentUser.firstName,
        lastName: this.currentUser.lastName,
        role: this.currentUser.role,
        isActive: this.currentUser.isActive
      });
    }
  }

  onSubmit(): void {
    if (this.userForm.valid && this.currentUser) {
      this.isSaving = true;
      this.errorMessage = '';
      this.successMessage = '';

      const formValue = this.userForm.value;
      const updateRequest = {
        id: this.currentUser.id,
        username: formValue.username.trim(),
        email: formValue.email.trim().toLowerCase(),
        firstName: formValue.firstName.trim(),
        lastName: formValue.lastName.trim(),
        role: formValue.role,
        isActive: formValue.isActive
      };

      this.userService.updateUser(updateRequest)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            if (response.success && response.data) {
              this.currentUser = response.data;
              this.successMessage = 'User updated successfully!';
              setTimeout(() => {
                this.router.navigate(['/users']);
              }, 2000);
            } else {
              this.errorMessage = response.error || 'Failed to update user';
            }
            this.isSaving = false;
          },
          error: (error) => {
            this.errorMessage = error.error || 'Failed to update user';
            this.isSaving = false;
          }
        });
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.userForm.controls).forEach(key => {
      this.userForm.get(key)?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.userForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${this.getFieldDisplayName(fieldName)} is required`;
      }
      if (field.errors['minlength']) {
        const requiredLength = field.errors['minlength'].requiredLength;
        return `${this.getFieldDisplayName(fieldName)} must be at least ${requiredLength} characters`;
      }
      if (field.errors['email']) {
        return 'Please enter a valid email address';
      }
      if (field.errors['pattern']) {
        if (fieldName === 'username') {
          return 'Username can only contain letters, numbers, and underscores';
        }
        if (fieldName === 'firstName' || fieldName === 'lastName') {
          return `${this.getFieldDisplayName(fieldName)} can only contain letters and spaces`;
        }
      }
    }
    return '';
  }

  private getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      username: 'Username',
      email: 'Email',
      firstName: 'First Name',
      lastName: 'Last Name',
      role: 'Role'
    };
    return displayNames[fieldName] || fieldName;
  }

  getRoleDisplayName(role: UserRole): string {
    const roleNames: { [key: string]: string } = {
      [UserRole.ADMIN]: 'Administrator',
      [UserRole.MODERATOR]: 'Moderator',
      [UserRole.USER]: 'Regular User'
    };
    return roleNames[role] || role;
  }

  getRoleDescription(role: UserRole): string {
    const descriptions: { [key: string]: string } = {
      [UserRole.ADMIN]: 'Full system access including user deletion',
      [UserRole.MODERATOR]: 'Can manage users but with limited permissions',
      [UserRole.USER]: 'Basic access to dashboard and profile'
    };
    return descriptions[role] || '';
  }

  canEditRole(): boolean {
    // Admins can edit any role, moderators can't edit admin roles
    const currentUserRole = this.authService.getCurrentUser()?.role;
    if (currentUserRole === UserRole.ADMIN) {
      return true;
    }
    if (currentUserRole === UserRole.MODERATOR && this.currentUser?.role !== UserRole.ADMIN) {
      return true;
    }
    return false;
  }

  canDeactivate(): boolean {
    // Prevent deactivating admin users and the current user
    const currentAuthUser = this.authService.getCurrentUser();
    if (this.currentUser?.role === UserRole.ADMIN) {
      return false;
    }
    if (this.currentUser?.id === currentAuthUser?.id) {
      return false;
    }
    return true;
  }

  cancel(): void {
    this.router.navigate(['/users']);
  }

  resetForm(): void {
    this.populateForm();
    this.errorMessage = '';
    this.successMessage = '';
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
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
} 