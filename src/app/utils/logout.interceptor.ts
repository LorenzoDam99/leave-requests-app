import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { catchError, switchMap, throwError } from 'rxjs';

export const logoutInterceptor: HttpInterceptorFn = (req, next) => {
  const authSrv = inject(AuthService);

  const excludedRequests = ['/api/login', '/api/refresh'];
  if (excludedRequests.includes(req.url)) return next(req);

  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && err.status === 401) {
        return authSrv.refresh().pipe(
          catchError((refreshErr) => {
            authSrv.logout();
            return throwError(() => refreshErr);
          }),
          switchMap(() => next(req))
        );
      }
      return throwError(() => err);
    })
  );
};
