import { Injectable, NgZone } from '@angular/core';
import { Serv } from './serv';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class IdleService {
  private idleTimeoutMs = 5 * 60 * 1000; // 5 minutes
  private activityEvents = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
  private timer: any;
  isIdle$ = new BehaviorSubject<boolean>(false);

  constructor(private zone: NgZone, private serv: Serv, private router: Router) {
    this.startTracking();
  }

  private startTracking() {
    this.zone.runOutsideAngular(() => {
      this.activityEvents.forEach(event =>
        window.addEventListener(event, this.resetTimer.bind(this))
      );
      this.resetTimer();
    });
  }

  private resetTimer() {
    clearTimeout(this.timer);
    this.isIdle$.next(false);
    this.timer = setTimeout(() => this.setIdle(), this.idleTimeoutMs);
  }

  private setIdle() {
    this.zone.run(() => {
      this.isIdle$.next(true);
      console.warn('User is idle — logging out.');
      this.serv.logout();
      this.router.navigate(['/login']);
    });
  }
}
