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
  templateUrl: './symptoms-page.html',
})
export class SymptomsPage {
  public messages = signal<Message[]>([]);
  public isLoading = signal(false);
  public readonly suggestions = DEMO_SUGGESTIONS['/chat/symptoms'].related;
  public chipVisible = signal(true);

  private chatService = inject(ChatService);

  handleSuggestion(suggestion: string) {
    this.handleMessage(suggestion);
    this.chipVisible.set(false);
  }

  handleMessage( prompt: string ) {
    this.isLoading.set(true);
    this.messages.update( prev => [...prev, { text: prompt, isLLM: false }] );

    this.chatService.sentSymptomsMessage({ prompt: prompt, model: environment.model }).subscribe({
      next: (response) => {
        this.messages.update( prev => [...prev, { text: response, isLLM: true }] );
        this.isLoading.set(false);
      }
    });
  }
}
