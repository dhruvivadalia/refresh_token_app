import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { IdleService } from './core/idle.service';
import { Serv } from './core/serv';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit{
  ngOnInit(): void {
    this.auth.startTokenWatcher()
  }
  protected readonly title = signal('refresh_token_app');
  idle = inject(IdleService)
  auth = inject(Serv)

}
