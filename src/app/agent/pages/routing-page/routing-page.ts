import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { environment } from '@environments/environment';
import { ChatMessageComponent, MyMessageComponent, TypingLoaderComponent, TextMessageBoxComponent, SuggestionChipComponent } from '@shared/components';
import { clear as clearStoredConversation, load, save } from '@shared/conversation-storage';
import { DEMO_SUGGESTIONS } from '@shared/demo-suggestions';
import { Message } from '@shared/interfaces';
import Keycloak from 'keycloak-js';
import { AgentService } from '../../agent.service';

const ROUTE = '/agent/routing';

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
  public readonly chips = computed(() => {
    const { related, unrelated } = DEMO_SUGGESTIONS['/agent/routing'];
    return [
      ...related.map((text, i) => ({ text, color: i === 0 ? ('primary' as const) : ('info' as const) })),
      ...unrelated.map((text) => ({ text, color: 'warning' as const })),
    ];
  });
  public hiddenChips = signal<Set<number>>(new Set());

  private agentService = inject(AgentService);
  private keycloak = inject(Keycloak);

  constructor() {
    const stored = load(this.keycloak.tokenParsed?.sub, ROUTE);
    if (stored) {
      this.messages.set(stored.messages);
      this.hiddenChips.set(new Set(stored.hiddenChips));
    }
  }

  clearConversation() {
    clearStoredConversation(this.keycloak.tokenParsed?.sub, ROUTE);
    this.messages.set([]);
    this.hiddenChips.set(new Set());
  }

  private persist() {
    save(this.keycloak.tokenParsed?.sub, ROUTE, {
      messages: this.messages(),
      hiddenChips: [...this.hiddenChips()],
    });
  }

  handleSuggestion(text: string, index: number) {
    this.handleMessage(text);
    this.hiddenChips.update((hidden) => new Set(hidden).add(index));
    this.persist();
  }

  handleMessage(prompt: string) {
    this.isLoading.set(true);
    this.messages.update(prev => [...prev, { text: prompt, isLLM: false }]);
    this.persist();

    this.agentService.routing({ prompt, model: environment.model }).subscribe({
      next: (response) => {
        this.messages.update(prev => [...prev, { text: response, isLLM: true }]);
        this.isLoading.set(false);
        this.persist();
      },
      error: () => {
        this.messages.update(prev => [...prev, { text: 'No se pudo obtener una respuesta. Inténtalo de nuevo.', isLLM: true }]);
        this.isLoading.set(false);
        this.persist();
      },
    });
  }
}
