import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Serv } from './serv';

export const gGuard: CanActivateFn = (route, state) => {
  const auth = inject(Serv);
  const router = inject(Router);
  const token = auth.getToken();

  if (!token) {
    auth.logout();
    return false;
  }
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiry = payload.exp;
    if (expiry * 1000 < Date.now()) {
      auth.logout();
      router.navigate(['/login']);
      return false;
    }
  } catch (e) {
    auth.logout();
    return false;
  }
  return true;
};
