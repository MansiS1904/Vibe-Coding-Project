import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { UserRole } from '../../models/user.model';

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.scss']
})
export class AddUserComponent implements OnInit, OnDestroy {
  userForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  
  userRoles = Object.values(UserRole);
  
  private destroy$ = new Subject<void>();

  constructor(
    private formBuilder: FormBuilder,
    private userService: UserService,
    private authService: AuthService,
    private router: Router
  ) {
    this.userForm = this.createUserForm();
  }

  ngOnInit(): void {
    // Check if user has permission to add users
    if (!this.authService.canManageUsers()) {
      this.router.navigate(['/dashboard']);
      return;
    }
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
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      role: [UserRole.USER, [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  private passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    
    if (confirmPassword?.errors?.['passwordMismatch']) {
      delete confirmPassword.errors['passwordMismatch'];
      if (Object.keys(confirmPassword.errors).length === 0) {
        confirmPassword.setErrors(null);
      }
    }
    
    return null;
  }

  onSubmit(): void {
    if (this.userForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const formValue = this.userForm.value;
      const createUserRequest = {
        username: formValue.username.trim(),
        email: formValue.email.trim().toLowerCase(),
        firstName: formValue.firstName.trim(),
        lastName: formValue.lastName.trim(),
        password: formValue.password,
        role: formValue.role
      };

      this.userService.createUser(createUserRequest)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            if (response.success) {
              this.successMessage = `User "${createUserRequest.username}" created successfully!`;
              setTimeout(() => {
                this.router.navigate(['/users']);
              }, 2000);
            } else {
              this.errorMessage = response.error || 'Failed to create user';
            }
            this.isLoading = false;
          },
          error: (error) => {
            this.errorMessage = error.error || 'Failed to create user';
            this.isLoading = false;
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
      if (field.errors['passwordMismatch']) {
        return 'Passwords do not match';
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
      password: 'Password',
      confirmPassword: 'Confirm Password',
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

  cancel(): void {
    this.router.navigate(['/users']);
  }

  resetForm(): void {
    this.userForm.reset();
    this.userForm.patchValue({ role: UserRole.USER });
    this.errorMessage = '';
    this.successMessage = '';
  }
} 