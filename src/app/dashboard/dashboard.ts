import { Component, inject } from '@angular/core';
import { Serv } from '../core/serv';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  imports: [],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  auth = inject(Serv)
  router = inject(Router)
logout() {
  this.auth.logout()
  this.router.navigate(['/login'])
}
}
