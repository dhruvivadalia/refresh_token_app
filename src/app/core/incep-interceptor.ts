import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpEvent,
  HttpErrorResponse,
  HttpClient,
} from '@angular/common/http';
import { Observable, EMPTY, throwError, from, switchMap, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { inject } from '@angular/core';
import { Serv } from './serv';
import { Router } from '@angular/router';
import { environment } from '../env/environment.development';
import { IdleService } from './idle.service';

export const incepInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> => {
  const baseUrl = environment.apiUrl;
  const auth = inject(Serv);
  const router = inject(Router);
  const http = inject(HttpClient);
  const idle = inject(IdleService);

  // Handle relative URLs
  let authReq = req.url.startsWith('http')
    ? req
    : req.clone({
        url: `${baseUrl.replace(/\/$/, '')}/${req.url.replace(/^\//, '')}`,
      });

  const token = auth.getToken();

  // ✅ If we already have a token
  if (token) {
    authReq = authReq.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp * 1000;
      const timeLeft = expiry - Date.now();

      // ✅ If token expires within 60 sec, refresh silently
      if (timeLeft < 60 * 1000 && !auth.isRefreshing) {
        if (idle.isIdle$.value) {
          // user is inactive → don't refresh
          auth.logout();
          router.navigate(['/login']);
          return EMPTY;
        }

        auth.isRefreshing = true;

        return auth.refreshTokens()!.pipe(
          switchMap((res) => {
            auth.isRefreshing = false;
            if (!res) {
              auth.logout();
              router.navigate(['/login']);
              return EMPTY;
            }

            // ✅ Retry the failed request with new token
            const newReq = authReq.clone({
              setHeaders: { Authorization: `Bearer ${auth.getToken()}` },
            });
            return next(newReq);
          }),
          catchError(() => {
            auth.isRefreshing = false;
            auth.logout();
            router.navigate(['/login']);
            return EMPTY;
          })
        );
      }
    } catch {
      auth.logout();
      router.navigate(['/login']);
      return EMPTY;
    }
  }

  // ✅ Default flow — just forward request
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Handle unauthorized (expired or invalid token)
      if (error.status === 401) {
        if (!auth.isRefreshing && auth.getRefreshToken()) {
          auth.isRefreshing = true;
          return auth.refreshTokens()!.pipe(
            switchMap(() => {
              auth.isRefreshing = false;
              const retryReq = authReq.clone({
                setHeaders: { Authorization: `Bearer ${auth.getToken()}` },
              });
              return next(retryReq);
            }),
            catchError(() => {
              auth.isRefreshing = false;
              auth.logout();
              router.navigate(['/login']);
              return EMPTY;
            })
          );
        }
        auth.logout();
        router.navigate(['/login']);
        return EMPTY;
      }
      return throwError(() => error);
    })
  );
};
