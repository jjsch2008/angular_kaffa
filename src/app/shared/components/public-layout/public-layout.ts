import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar';
import { FooterComponent } from '../footer/footer';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  host: { class: 'public-layout-host' },
  template: `
    <app-navbar />
    <main class="public-main">
      <router-outlet />
    </main>
    <app-footer />
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        min-height: 100dvh;
      }
      .public-main {
        flex: 1 0 auto;
        width: 100%;
      }
    `,
  ],
})
export class PublicLayoutComponent {}
