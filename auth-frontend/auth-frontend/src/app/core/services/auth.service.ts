 
import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import {
  Observable,
  tap,
  map,
  finalize,
  catchError,
  throwError
} from 'rxjs';

export type UserRole = 'admin' | 'user';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  age?: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  // LOCAL BACKEND API
  private apiUrl = 'http://localhost:3000/api';

  private currentUserSignal = signal<User | null>(
    this.getStoredUser()
  );

  private tokenSignal = signal<string | null>(
    this.getStoredToken()
  );

  private loadingSignal = signal(false);
  private errorSignal = signal<string | null>(null);

  // COMPUTED SIGNALS
  isLoggedIn = computed(
    () => !!this.tokenSignal() && !!this.currentUserSignal()
  );

  currentUser = computed(() => this.currentUserSignal());
  currentToken = computed(() => this.tokenSignal());
  isLoading = computed(() => this.loadingSignal());
  error = computed(() => this.errorSignal());

  isAdmin = computed(
    () => this.currentUserSignal()?.role === 'admin'
  );

  isUser = computed(
    () => this.currentUserSignal()?.role === 'user'
  );

  // LOGIN
  login(credentials: LoginRequest): Observable<AuthResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.post<any>(
      `${this.apiUrl}/auth/login`,
      credentials
    ).pipe(
      map(response => {
        console.log('Backend login response:', response);

        const authData: AuthResponse =
          response?.data?.data?.token
            ? response.data.data
            : response?.data?.token
              ? response.data
              : response;

        if (!authData?.token || !authData?.user) {
          throw new Error(
            response?.message ||
            'Login response is missing token or user information.'
          );
        }

        if (
          authData.user.role !== 'admin' &&
          authData.user.role !== 'user'
        ) {
          throw new Error('Invalid account role.');
        }

        if (authData.user.isActive === false) {
          throw new Error('Your account is inactive.');
        }

        return authData;
      }),

      tap(authData => {
        this.handleLoginSuccess(authData);
      }),

      catchError(error => {
        console.error('Login error:', error);

        const message =
          error.error?.error?.message ||
          error.error?.message ||
          error.message ||
          'Unable to sign in. Please try again.';

        this.errorSignal.set(message);

        return throwError(() => error);
      }),

      finalize(() => {
        this.loadingSignal.set(false);
      })
    );
  }

  // REGISTER
  register(data: RegisterRequest): Observable<{ message: string }> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return this.http.post<any>(
      `${this.apiUrl}/auth/register`,
      data
    ).pipe(
      map(response => ({
        message:
          response?.data?.message ||
          response?.message ||
          'Registration successful'
      })),

      catchError(error => {
        this.errorSignal.set(
          error.error?.error?.message ||
          error.error?.message ||
          'Registration failed.'
        );

        return throwError(() => error);
      }),

      finalize(() => this.loadingSignal.set(false))
    );
  }

  // VERIFY EMAIL
  verifyEmail(token: string): Observable<{ message: string }> {
    return this.http.get<any>(
      `${this.apiUrl}/auth/verify-email`,
      { params: { token } }
    ).pipe(
      map(response => ({
        message: response.message || 'Email verified successfully'
      }))
    );
  }

  // FORGOT PASSWORD
  forgotPassword(email: string): Observable<{ message: string }> {
    return this.http.post<any>(
      `${this.apiUrl}/auth/forgot-password`,
      { email }
    ).pipe(
      map(response => ({
        message: response.message || 'Reset link sent'
      }))
    );
  }

  // RESET PASSWORD
  resetPassword(
    token: string,
    newPassword: string
  ): Observable<{ message: string }> {
    return this.http.post<any>(
      `${this.apiUrl}/auth/reset-password`,
      { token, newPassword }
    ).pipe(
      map(response => ({
        message: response.message || 'Password reset successful'
      }))
    );
  }

  // GET CURRENT USER
  getCurrentUser(): Observable<User> {
    return this.http.get<any>(
      `${this.apiUrl}/auth/me`
    ).pipe(
      map(response => {
        const user = response?.data?.data ||
                     response?.data ||
                     response;

        if (!user?.id || !user?.role) {
          throw new Error('Unable to retrieve valid user information.');
        }

        return user as User;
      }),

      tap(user => {
        this.currentUserSignal.set(user);

        localStorage.setItem(
          'current_user',
          JSON.stringify(user)
        );
      })
    );
  }

  // VERIFY SESSION
  verifySession(): Observable<User> {
    return this.getCurrentUser().pipe(
      tap({
        error: () => this.logout()
      })
    );
  }

  // ROLE CHECKING
  hasRole(role: UserRole): boolean {
    return this.currentUserSignal()?.role === role;
  }

  // REDIRECT BY ROLE
  redirectByRole(): void {
    const user = this.currentUserSignal();

    if (!user) {
      this.router.navigate(['/auth/login']);
      return;
    }

    if (user.role === 'admin') {
      this.router.navigate(['/admin/dashboard']);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  // LOGOUT
  logout(): void {
    this.currentUserSignal.set(null);
    this.tokenSignal.set(null);

    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_user');

    this.router.navigate(['/auth/login']);
  }

  // CLEAR ERROR
  clearError(): void {
    this.errorSignal.set(null);
  }

  // SAVE LOGIN DATA
  private handleLoginSuccess(authData: AuthResponse): void {
    this.tokenSignal.set(authData.token);
    this.currentUserSignal.set(authData.user);

    localStorage.setItem('auth_token', authData.token);
    localStorage.setItem(
      'current_user',
      JSON.stringify(authData.user)
    );

    console.log('LOGIN SESSION SAVED');
    console.log('Logged in user:', authData.user);
    console.log('Is logged in:', this.isLoggedIn());
  }

  // GET STORED TOKEN
  private getStoredToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  // GET STORED USER
  private getStoredUser(): User | null {
    const stored = localStorage.getItem('current_user');

    if (!stored) {
      return null;
    }

    try {
      return JSON.parse(stored) as User;
    } catch {
      localStorage.removeItem('current_user');
      return null;
    }
  }
}
