import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, catchError, distinctUntilChanged, map, of, ReplaySubject, tap, throwError } from 'rxjs';
import { JwtService } from './jwt.service';
import { User } from '../interfaces/user.entity';

type LoginResponse = { user: User; token: string; refreshToken: string };
type RefreshResponse = { token: string; refreshToken: string };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private jwtSrv = inject(JwtService);



  private _currentUser$ = new ReplaySubject<User | null>(1);
  currentUser$ = this._currentUser$.asObservable();

  isAuthenticated$ = this.currentUser$.pipe(
    map(user => !!user),
    distinctUntilChanged()
  );
  constructor() {
    this._currentUser$.next(null); // IMPORTANT: sblocca i guard subito
    // poi fai la tua init (token valid? fetchUser? ecc.)
  }
  private _sessionReady$ = new BehaviorSubject<boolean>(false);
  sessionReady$ = this._sessionReady$.asObservable();

  hasValidSession$ = this.sessionReady$.pipe(
    map(() => this.jwtSrv.areTokensValid()),
    distinctUntilChanged()
  );
 init() {
  if (!this.jwtSrv.areTokensValid()) {
    this.logout();
    this._sessionReady$.next(true);
    return of(null);
  }

  return this.fetchUser().pipe(
    tap(() => this._sessionReady$.next(true)),
    catchError(err => {
      this._sessionReady$.next(true);
      return of(null);
    })
  );
}


  register(payload: { firstName: string; lastName: string; picture: string; username: string; password: string }) {
    return this.http.post<User>('/api/register', payload);
  }

  login(username: string, password: string) {
    return this.http.post<LoginResponse>('/api/login', { username, password }).pipe(
      tap(res => this.jwtSrv.setToken(res.token, res.refreshToken)),
      tap(res => this._currentUser$.next(res.user)),
      map(res => res.user)
    );
  }

  refresh() {
    const tokens = this.jwtSrv.getToken();
    if (!tokens?.refreshToken) {
      return throwError(() => new Error('Missing refresh token'));
    }

    return this.http.post<RefreshResponse>(
      '/api/refresh',
      { refreshToken: tokens.refreshToken }
    ).pipe(
      tap(res => this.jwtSrv.setToken(res.token, res.refreshToken))
    );
  }

  fetchUser() {
    return this.http.get<User>('/api/users/me').pipe(
      tap(user => this._currentUser$.next(user)),
      catchError(_ => {
        this._currentUser$.next(null);
        return of(null);
      })
    );
  }

  logout() {
    this.jwtSrv.removeToken();
    this._currentUser$.next(null);
  }
}
