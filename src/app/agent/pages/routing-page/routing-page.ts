import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { environment } from '@environments/environment';
import { ChatMessageComponent, MyMessageComponent, TypingLoaderComponent, TextMessageBoxComponent, SuggestionChipComponent } from '@shared/components';
import { DEMO_SUGGESTIONS } from '@shared/demo-suggestions';
import { Message } from '@shared/interfaces';
import { AgentService } from '../../agent.service';

@Component({
  selector: 'app-routing-page',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ChatMessageComponent,
    MyMessageComponent,
    TypingLoaderComponent,
    TextMessageBoxComponent,
    SuggestionChipComponent,
  ],
  templateUrl: './routing-page.html',
})
export class RoutingPage {
  public messages = signal<Message[]>([]);
  public isLoading = signal(false);
  public readonly suggestion = DEMO_SUGGESTIONS['/agent/routing'];
  public chipVisible = signal(true);

  private agentService = inject(AgentService);

  handleSuggestion() {
    this.handleMessage(this.suggestion);
    this.chipVisible.set(false);
  }

  handleMessage(prompt: string) {
    this.isLoading.set(true);
    this.messages.update(prev => [...prev, { text: prompt, isLLM: false }]);

    this.agentService.routing({ prompt, model: environment.model }).subscribe({
      next: (response) => {
        this.messages.update(prev => [...prev, { text: response, isLLM: true }]);
        this.isLoading.set(false);
      },
      error: () => {
        this.messages.update(prev => [...prev, { text: 'No se pudo obtener una respuesta. Inténtalo de nuevo.', isLLM: true }]);
        this.isLoading.set(false);
      },
    });
  }
}
