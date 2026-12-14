import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { environment } from '@environments/environment';
import { ChatMessageComponent, MyMessageComponent, TypingLoaderComponent, TextMessageBoxComponent, SuggestionChipComponent } from '@shared/components';
import { DEMO_SUGGESTIONS } from '@shared/demo-suggestions';
import { Message } from '@shared/interfaces';
import { ChatService } from '../../chat.service';

@Component({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ChatMessageComponent,
    MyMessageComponent,
    TypingLoaderComponent,
    TextMessageBoxComponent,
    SuggestionChipComponent,
  ],
  templateUrl: './chat-stream-page.html',
})
export class ChatStreamPage {
  public messages = signal<Message[]>([]);
  public isLoading = signal(false);
  public streamStarted = signal(false);
  public readonly suggestions = DEMO_SUGGESTIONS['/chat/stream'].related;
  public chipVisible = signal(true);

  private chatService = inject(ChatService);

  handleSuggestion(suggestion: string) {
    this.handleMessage(suggestion);
    this.chipVisible.set(false);
  }

  handleMessage( prompt: string ) {
    this.isLoading.set(true);
    this.streamStarted.set(false);
    this.messages.update( prev => [...prev, { text: prompt, isLLM: false }] );
    const messageIndex = this.messages().length;

    this.chatService.sentChatStreamMessage({ prompt, model: environment.model }).subscribe({
      next: (text) => {
        this.streamStarted.set(true);
        this.messages.update( prev => [
          ...prev.slice(0, messageIndex),
          { text, isLLM: true },
        ] );
      },
      complete: () => this.isLoading.set(false),
      error: () => this.isLoading.set(false),
    });
  }
}
