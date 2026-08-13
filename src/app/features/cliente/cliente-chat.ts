import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cliente-chat',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="chat-layout">
      <div class="chat-header">
        <img src="https://ui-avatars.com/api/?name=Barista&background=293f2c&color=fff" alt="barista" />
        <div>
          <div style="font-weight:600">Soporte Kaffa</div>
          <small style="opacity:0.8">En línea</small>
        </div>
      </div>
      <div class="chat-messages" #box>
        @for (m of messages(); track $index) {
          <div class="msg" [class.msg-user]="m.from==='me'" [class.msg-barista]="m.from==='other'">
            {{ m.text }}
          </div>
        }
      </div>
      <div class="chat-input">
        <input type="text" [(ngModel)]="draft" placeholder="Escribe..." (keyup.enter)="send()" />
        <button class="chat-send-btn" type="button" (click)="send()"><i class="fa-solid fa-paper-plane"></i></button>
      </div>
    </div>
    <p style="opacity:.6;font-size:12px;margin-top:8px">Chat de demostración (sin backend de mensajería).</p>
  `,
})
export class ClienteChatComponent {
  draft = '';
  readonly messages = signal<{ from: 'me' | 'other'; text: string }[]>([
    { from: 'other', text: '¡Hola! ¿En qué te puedo ayudar hoy?' },
  ]);

  send(): void {
    if (!this.draft.trim()) return;
    const text = this.draft;
    this.draft = '';
    this.messages.update((m) => [...m, { from: 'me', text }]);
    setTimeout(() => {
      this.messages.update((m) => [...m, { from: 'other', text: 'Entendido. Enseguida te ayudamos ☕' }]);
    }, 1200);
  }
}
