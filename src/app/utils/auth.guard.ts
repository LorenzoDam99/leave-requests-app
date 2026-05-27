import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { JwtService } from '../services/jwt.service';
import { AuthService } from '../services/auth.service';
import { filter, map, switchMap, take } from 'rxjs';

export const authGuard: CanActivateFn = (_route, state) => {
  const jwt = inject(JwtService);
  const router = inject(Router);

  return jwt.areTokensValid()
    ? true
    : router.createUrlTree(['/login'], { queryParams: { requestedUrl: state.url } });
};

export const guestGuard: CanActivateFn = () => {
  const jwt = inject(JwtService);
  const router = inject(Router);

  return jwt.areTokensValid()
    ? router.createUrlTree(['/dashboard'])
    : true;
};

export const responsabileGuard: CanActivateFn = () => {
  const authSrv = inject(AuthService);
  const router = inject(Router);

  return authSrv.sessionReady$.pipe(
    filter(ready => ready),
    take(1),
    switchMap(() => authSrv.currentUser$.pipe(take(1))),
    map(user => {
      if (user?.role === 'Responsabile') return true;
      return router.createUrlTree(['/dashboard']);
    })
  );
};
