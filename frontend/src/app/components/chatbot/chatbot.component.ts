import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatbotService, ChatMessage } from '../../services/chatbot.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [FormsModule],
  template: `
    <!-- Floating Toggle Button -->
    <button
      type="button"
      class="chat-fab"
      (click)="toggleChat()"
      [attr.aria-label]="isOpen ? 'Fermer l\\'assistant ParaSoins' : 'Ouvrir l\\'assistant ParaSoins'"
      title="Assistant IA ParaSoins"
    >
      @if (isOpen) {
        <span class="fab-icon">✕</span>
      } @else {
        <span class="fab-icon">💬</span>
        <span class="fab-label">Assistant IA</span>
      }
    </button>

    <!-- Chat Window -->
    @if (isOpen) {
      <div class="chat-window" role="dialog" aria-label="Assistant IA ParaSoins">
        <div class="chat-header">
          <div class="chat-header-info">
            <div class="chat-avatar">✨</div>
            <div>
              <div class="chat-title">Assistant ParaSoins</div>
              <div class="chat-subtitle">
                IA Générative · {{ lastModel || 'Gemini' }}
              </div>
            </div>
          </div>
          <div class="chat-header-actions">
            <button
              type="button"
              class="header-btn"
              (click)="resetChat()"
              title="Nouvelle conversation"
            >
              ↺
            </button>
            <button
              type="button"
              class="header-btn"
              (click)="toggleChat()"
              title="Fermer"
            >
              ✕
            </button>
          </div>
        </div>

        <div class="chat-messages" #messagesContainer>
          @for (msg of messages; track $index) {
            <div class="msg-row" [class.msg-user]="msg.role === 'user'" [class.msg-bot]="msg.role === 'model'">
              <div class="msg-bubble">{{ msg.text }}</div>
            </div>
          }

          @if (isLoading) {
            <div class="msg-row msg-bot">
              <div class="msg-bubble typing">
                <span></span><span></span><span></span>
              </div>
            </div>
          }
        </div>

        @if (messages.length <= 1 && !isLoading) {
          <div class="quick-prompts">
            @for (suggestion of suggestions; track suggestion) {
              <button
                type="button"
                class="chip"
                (click)="useSuggestion(suggestion)"
              >
                {{ suggestion }}
              </button>
            }
          </div>
        }

        <form class="chat-input-bar" (ngSubmit)="send()">
          <input
            type="text"
            name="chatInput"
            [(ngModel)]="userInput"
            placeholder="Posez votre question..."
            [disabled]="isLoading"
            autocomplete="off"
          />
          <button
            type="submit"
            class="send-btn"
            [disabled]="isLoading || !userInput.trim()"
            aria-label="Envoyer"
          >
            ➤
          </button>
        </form>
      </div>
    }
  `,
  styles: [`
    .chat-fab {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 1050;
      display: flex;
      align-items: center;
      gap: 8px;
      background: linear-gradient(135deg, #0d9488, #0f766e);
      color: #ffffff;
      border: none;
      border-radius: 999px;
      padding: 12px 18px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(13, 148, 136, 0.35);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .chat-fab:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 28px rgba(13, 148, 136, 0.45);
    }

    .fab-icon {
      font-size: 18px;
      line-height: 1;
    }

    .chat-window {
      position: fixed;
      bottom: 84px;
      right: 24px;
      z-index: 1050;
      width: 370px;
      max-width: calc(100vw - 32px);
      height: 520px;
      max-height: calc(100vh - 110px);
      background: #ffffff;
      border-radius: 16px;
      box-shadow: 0 16px 48px rgba(15, 23, 42, 0.22);
      border: 1px solid #e2e8f0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      font-family: inherit;
    }

    .chat-header {
      background: linear-gradient(135deg, #0d9488, #0f766e);
      color: #ffffff;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .chat-header-info {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .chat-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
    }

    .chat-title {
      font-weight: 700;
      font-size: 15px;
    }

    .chat-subtitle {
      font-size: 11px;
      opacity: 0.9;
    }

    .chat-header-actions {
      display: flex;
      gap: 6px;
    }

    .header-btn {
      background: rgba(255, 255, 255, 0.16);
      color: #ffffff;
      border: none;
      width: 28px;
      height: 28px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .header-btn:hover {
      background: rgba(255, 255, 255, 0.28);
    }

    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      background: #f8fafc;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .msg-row {
      display: flex;
    }

    .msg-user {
      justify-content: flex-end;
    }

    .msg-bot {
      justify-content: flex-start;
    }

    .msg-bubble {
      max-width: 82%;
      padding: 10px 13px;
      border-radius: 14px;
      font-size: 13.5px;
      line-height: 1.45;
      white-space: pre-line;
      word-break: break-word;
    }

    .msg-user .msg-bubble {
      background: #0d9488;
      color: #ffffff;
      border-bottom-right-radius: 4px;
    }

    .msg-bot .msg-bubble {
      background: #ffffff;
      color: #1e293b;
      border: 1px solid #e2e8f0;
      border-bottom-left-radius: 4px;
    }

    .quick-prompts {
      padding: 8px 12px;
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .chip {
      background: #ffffff;
      color: #0f766e;
      border: 1px solid #99f6e4;
      border-radius: 999px;
      padding: 5px 10px;
      font-size: 12px;
      cursor: pointer;
      transition: background 0.15s ease;
    }

    .chip:hover {
      background: #f0fdfa;
    }

    .chat-input-bar {
      display: flex;
      gap: 8px;
      padding: 10px 12px;
      background: #ffffff;
      border-top: 1px solid #e2e8f0;
    }

    .chat-input-bar input {
      flex: 1;
      border: 1px solid #cbd5e1;
      border-radius: 999px;
      padding: 9px 14px;
      font-size: 13.5px;
      outline: none;
    }

    .chat-input-bar input:focus {
      border-color: #0d9488;
    }

    .send-btn {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      border: none;
      background: #0d9488;
      color: #ffffff;
      font-size: 15px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .send-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .typing {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 12px 14px;
    }

    .typing span {
      width: 7px;
      height: 7px;
      background: #0d9488;
      border-radius: 50%;
      animation: bounce 1.2s infinite ease-in-out;
    }

    .typing span:nth-child(2) { animation-delay: 0.2s; }
    .typing span:nth-child(3) { animation-delay: 0.4s; }

    @keyframes bounce {
      0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
      40% { transform: scale(1); opacity: 1; }
    }
  `]
})
export class ChatbotComponent {
  @ViewChild('messagesContainer') private messagesContainer?: ElementRef<HTMLDivElement>;

  isOpen = false;
  isLoading = false;
  userInput = '';
  lastModel = '';

  private readonly welcomeMessage: ChatMessage = {
    role: 'model',
    text: 'Bonjour ! Je suis l\'assistant IA ParaSoins. Comment puis-je vous aider à choisir vos soins aujourd\'hui ?'
  };

  messages: ChatMessage[] = [this.welcomeMessage];

  suggestions: string[] = [
    'Crème pour peau sensible ?',
    'Quels sont les frais de livraison ?',
    'Meilleur produit à moins de 50 DT'
  ];

  constructor(private chatbotService: ChatbotService) {}

  toggleChat(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.scrollToBottom();
    }
  }

  resetChat(): void {
    this.messages = [this.welcomeMessage];
    this.userInput = '';
    this.lastModel = '';
  }

  useSuggestion(text: string): void {
    this.userInput = text;
    this.send();
  }

  send(): void {
    const text = this.userInput.trim();
    if (!text || this.isLoading) {
      return;
    }

    // Send previous messages as history (skip the initial static welcome greeting)
    const historyToSend = this.messages.slice(1);

    this.messages.push({ role: 'user', text });
    this.userInput = '';
    this.isLoading = true;
    this.scrollToBottom();

    this.chatbotService.sendMessage(text, historyToSend).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.lastModel = res.model || '';
        this.messages.push({
          role: 'model',
          text: res.reply || 'Je n\'ai pas pu générer de réponse.'
        });
        this.scrollToBottom();
      },
      error: () => {
        this.isLoading = false;
        this.messages.push({
          role: 'model',
          text: 'Désolé, l\'assistant ParaSoins est temporairement indisponible. Veuillez réessayer dans quelques instants.'
        });
        this.scrollToBottom();
      }
    });
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      const el = this.messagesContainer?.nativeElement;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    }, 30);
  }
}