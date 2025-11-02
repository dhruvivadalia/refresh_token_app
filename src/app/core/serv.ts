import { inject, Injectable } from '@angular/core';
import { LoginDto, LoginInterface } from '../interface/login';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Observable, EMPTY } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Serv {
  private http = inject(HttpClient);

  // ✅ Recommended consistent naming
  private readonly tokenKey = 'accessToken';
  private readonly refreshKey = 'refreshToken';

  baseUrl = 'https://localhost:7237';

  isRefreshing = false;

  // in AuthService or IdleService
  startTokenWatcher() {
    setInterval(() => {
      const token = this.getToken();
      if (!token || this.isRefreshing) return;

      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const expiry = payload.exp * 1000;
        const timeLeft = expiry - Date.now();
        console.log('Token time left (ms):', timeLeft / 60000, 'Expiry:', new Date(expiry).toISOString());

        // less than 1 minute left
        if (timeLeft < 60 * 1000) {
          console.log('%c[Auth] 🔄 Auto refreshing access token...', 'color: orange; font-weight: bold;');
          this.isRefreshing = true;

          this.refreshTokens()?.subscribe({
            next: () => {
              console.log('%c[Auth] ✅ Auto refresh success', 'color: green; font-weight: bold;');
              this.isRefreshing = false;
            },
            error: () => {
              console.log('%c[Auth] ❌ Auto refresh failed', 'color: red; font-weight: bold;');
              this.logout();
              this.isRefreshing = false;
            }
          });
        }
      } catch (e) {
        console.warn('[Auth] Invalid token payload', e);
        this.logout();
      }
    }, 30_000); // check every 30 seconds
  }




  // ---------------- AUTH BASIC ----------------

  login(credentials: LoginDto) {
    return this.http.post<LoginInterface>(`${this.baseUrl}/login`, credentials);
  }

  logout() {
    localStorage.clear();
  }

  // ---------------- TOKEN MANAGEMENT ----------------

  setToken(token: string) {
    localStorage.setItem(this.tokenKey, token);
  }

  setRefreshToken(refresh: string) {
    localStorage.setItem(this.refreshKey, refresh);
  }

  getToken() {
    return localStorage.getItem(this.tokenKey);
  }

  getRefreshToken() {
    return localStorage.getItem(this.refreshKey);
  }

  hasToken(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }

  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) return true;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }

  // ---------------- REFRESH LOGIC ----------------

  refreshTokens() {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return null;

    return this.http.post(`${this.baseUrl}/refresh-token`, { refreshToken }).pipe(
      tap((res: any) => {
        if (res?.accessToken && res?.refreshToken) {
          this.setToken(res.accessToken);
          this.setRefreshToken(res.refreshToken);
          console.log('%c[Auth] 🔑 Tokens updated successfully', 'color: green; font-weight: bold;');
        }
      })
    );
  }

}
