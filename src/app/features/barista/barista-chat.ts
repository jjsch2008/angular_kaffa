import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-barista-chat',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="content-section active">
      <h2 class="section-title">Chat con Cliente</h2>
      <div class="chat-container">
        <div class="chat-messages">
          @for (m of messages(); track $index) {
            <div class="message" [class.sent]="m.from==='me'" [class.received]="m.from==='other'">
              {{ m.text }}
              <div class="meta">{{ m.time }}</div>
            </div>
          }
        </div>
        <div class="chat-input-area">
          <input type="text" [(ngModel)]="draft" placeholder="Escribe un mensaje..." (keyup.enter)="send()" />
          <button class="btn-send" type="button" (click)="send()"><i class="fa-solid fa-paper-plane"></i></button>
        </div>
      </div>
      <p style="opacity:.6;font-size:12px;margin-top:8px">Chat local de demostración (sin backend de mensajería).</p>
    </div>
  `,
})
export class BaristaChatComponent {
  draft = '';
  readonly messages = signal<{ from: 'me' | 'other'; text: string; time: string }[]>([
    { from: 'other', text: 'Hola, ¿cuánto tarda mi pedido?', time: 'Ahora' },
  ]);

  send(): void {
    if (!this.draft.trim()) return;
    this.messages.update((m) => [...m, { from: 'me', text: this.draft, time: 'Ahora' }]);
    this.draft = '';
    setTimeout(() => {
      this.messages.update((m) => [...m, { from: 'other', text: 'Enseguida te atendemos ☕', time: 'Ahora' }]);
    }, 900);
  }
}
