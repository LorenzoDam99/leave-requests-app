import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { JwtService } from '../services/jwt.service';
import { catchError, switchMap, throwError } from 'rxjs';

export const refreshInterceptor: HttpInterceptorFn = (req, next) => {
  const authSrv = inject(AuthService);
  const jwtSrv = inject(JwtService);

  const excluded = ['/api/utenti/login', '/api/utenti/refresh', '/api/utenti/register'];
  if (excluded.some(x => req.url.includes(x))) return next(req);

  return next(req).pipe(
    catchError((err: unknown) => {
      if (!(err instanceof HttpErrorResponse) || err.status !== 401) {
        return throwError(() => err);
      }

      return authSrv.refresh().pipe(
        switchMap(() => {
          const t = jwtSrv.getToken();
          if (!t?.token) return next(req);
          const retryReq = req.clone({
            setHeaders: { Authorization: `Bearer ${t.token}` },
          });
          return next(retryReq);
        }),
        catchError(refreshErr => {
          authSrv.logout();
          return throwError(() => refreshErr);
        })
      );
    })
  );
};
