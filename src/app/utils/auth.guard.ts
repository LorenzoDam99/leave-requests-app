import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, take } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { JwtService } from '../services/jwt.service';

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
    ? router.createUrlTree(['/not-found'])
    : true;
};

