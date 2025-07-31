import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';
import { AuthUser } from '../../models/user.model';

@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.scss']
})
export class NavigationComponent implements OnInit {
  currentUser: AuthUser | null = null;
  currentTheme$ = this.themeService.currentTheme$;

  constructor(
    private authService: AuthService,
    public themeService: ThemeService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  get userName(): string {
    return this.authService.getUserFullName();
  }

  get canManageUsers(): boolean {
    return this.authService.canManageUsers();
  }

  get themeIcon(): string {
    return this.themeService.getThemeIcon();
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }
} 