import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { PRODUCTOS_STATIC } from '../../../core/services/productos-static.data';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './home.html',
})
export class HomeComponent implements OnInit, OnDestroy {
  destacados = PRODUCTOS_STATIC.filter((p) => p.categoria === 'Cafés').slice(0, 3);

  ngOnInit(): void { document.body.classList.add('home-page'); }
  ngOnDestroy(): void { document.body.classList.remove('home-page'); }
}
