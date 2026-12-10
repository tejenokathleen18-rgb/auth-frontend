
import {
    HttpInterceptorFn,
    HttpErrorResponse
} from '@angular/common/http';

import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {

            const publicEndpoints = [
                '/auth/login',
                '/auth/register',
                '/auth/forgot-password',
                '/auth/reset-password',
                '/auth/verify-email'
            ];

            const isPublicRequest = publicEndpoints.some(endpoint =>
                req.url.includes(endpoint)
            );

            if (error.status === 401 && !isPublicRequest) {
                console.warn('Session expired or unauthorized.');
                authService.logout();
            }

            if (error.status === 403) {
                console.error(
                    'Access denied:',
                    error.error?.error?.message || 'Forbidden'
                );
            }

            return throwError(() => error);
        })
    );
};
