import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Serv } from '../core/serv';
import { LoginInterface } from '../interface/login';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login implements OnInit {
  ngOnInit(): void {
    if (this.auth.hasToken()) {
      this.router.navigate(['/dashboard']);
    }
    else {
      this.router.navigate(['/login']);
    }
  }

  auth = inject(Serv)
  router = inject(Router)

  loginForm = new FormGroup({
    user_Phone: new FormControl('', [Validators.required, Validators.pattern('^[a-z0-9._]+$')]),
    user_Password: new FormControl('', [Validators.required]),
  });

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    const Json = {
      user_Phone: this.loginForm.value.user_Phone!,
      user_Password: this.loginForm.value.user_Password!,
    };

    this.auth.login(Json).subscribe({
      next: (resp: LoginInterface) => {
        if (resp) {
          this.auth.setToken(resp.accessToken);
          this.auth.setRefreshToken(resp.refreshToken);
          console.log(resp)
          this.router.navigate(['/dashboard']);
        } else {
          alert("Invalid Credentials");
          this.router.navigate(['/login']);
        }
      },
      error: (err) => {
        console.error('Login failed', err);
        alert(err.error.message || 'An error occurred during login.');
        this.router.navigate(['/login']);
      }
    });
  }
}
