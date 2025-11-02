import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.js';
import 'bootstrap-icons/font/bootstrap-icons.css';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
  

// function debounce(func: Function, delay: number) {
//   let timer: any;
//   return (...args: any[]) => {
//     clearTimeout(timer);
//     timer = setTimeout(() => func(...args), delay);
//   };
// }

// function updateActivity() {
//   fetch("/api/user/active", { method: "POST" });
// }

// window.addEventListener("mousemove", debounce(updateActivity, 5000));
// window.addEventListener("keydown", debounce(updateActivity, 5000));

