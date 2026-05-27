import { Routes } from '@angular/router';
import { authGuard, guestGuard, responsabileGuard } from './utils/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then(m => m.Login),
    canActivate: [guestGuard],
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register').then(m => m.Register),
    canActivate: [guestGuard],
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard),
    canActivate: [authGuard],
  },
  {
    path: 'aggregato',
    loadComponent: () => import('./pages/aggregato/aggregato').then(m => m.Aggregato),
    canActivate: [authGuard, responsabileGuard],
  },
  {
    path: 'not-found',
    loadComponent: () => import('./pages/not-found/not-found').then(m => m.NotFound),
  },
  {
    path: '**',
    redirectTo: 'not-found',
  },
];
