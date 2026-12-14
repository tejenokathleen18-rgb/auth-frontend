
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators
} from '@angular/forms';
import {
  Router,
  RouterLink,
  ActivatedRoute
} from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  private returnUrl: string | null = null;

  loginForm = this.fb.group({
    email: ['', [
      Validators.required,
      Validators.email
    ]],
    password: ['', [
      Validators.required,
      Validators.minLength(8)
    ]]
  });

  isLoading = this.authService.isLoading;
  error = this.authService.error;

  ngOnInit(): void {

    this.returnUrl =
      this.route.snapshot.queryParams['returnUrl'] || null;

    if (this.authService.isLoggedIn()) {
      this.redirectByRole();
    }
  }

  // LOGIN SUBMISSION
  onSubmit(): void {

    console.log('LOGIN BUTTON CLICKED');

    this.authService.clearError();

    if (this.loginForm.invalid) {
      console.log('LOGIN FORM INVALID');
      this.loginForm.markAllAsTouched();
      return;
    }

    if (this.isLoading()) {
      console.log('LOGIN ALREADY IN PROGRESS');
      return;
    }

    const email =
      this.loginForm.controls.email.value?.trim();

    const password =
      this.loginForm.controls.password.value;

    if (!email || !password) {
      console.log('EMAIL OR PASSWORD IS EMPTY');
      return;
    }

    console.log('SENDING LOGIN REQUEST...');

    this.authService.login({
      email,
      password
    }).subscribe({

      next: async (response) => {

        console.log('LOGIN RESPONSE:', response);

        const user = response.user;

        if (!user) {
          console.error('User information missing.');
          return;
        }

        const destination =
          user.role === 'admin'
            ? (
                this.isSafeReturnUrl(this.returnUrl, true)
                  ? this.returnUrl!
                  : '/admin/dashboard'
              )
            : (
                this.isSafeReturnUrl(this.returnUrl, false)
                  ? this.returnUrl!
                  : '/dashboard'
              );

        console.log('USER ROLE:', user.role);
        console.log('REDIRECT DESTINATION:', destination);
        console.log(
          'IS LOGGED IN:',
          this.authService.isLoggedIn()
        );

        try {

          const success =
            await this.router.navigateByUrl(destination);

          console.log('NAVIGATION SUCCESS:', success);
          console.log('CURRENT URL:', this.router.url);

          if (!success) {
            console.error(
              'Angular navigation was rejected.'
            );
          }

        } catch (error) {

          console.error('NAVIGATION ERROR:', error);

        }
      },

      error: (error) => {
        console.error('LOGIN REQUEST FAILED:', error);
      }

    });
  }

  // REDIRECT ALREADY LOGGED-IN USERS
  private redirectByRole(): void {

    const user = this.authService.currentUser();

    if (!user) {
      return;
    }

    if (user.role === 'admin') {
      this.router.navigate(['/admin/dashboard']);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  // VALIDATE RETURN URL
  private isSafeReturnUrl(
    url: string | null,
    isAdmin: boolean
  ): url is string {

    if (
      !url ||
      !url.startsWith('/') ||
      url.startsWith('//') ||
      url.includes('\\') ||
      url.includes('://')
    ) {
      return false;
    }

    if (url.startsWith('/auth')) {
      return false;
    }

    if (url.startsWith('/admin')) {
      return isAdmin;
    }

    return true;
  }

  // FORM CONTROLS
  get f() {
    return this.loginForm.controls;
  }

}
