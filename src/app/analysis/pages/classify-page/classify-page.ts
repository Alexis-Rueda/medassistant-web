import { Component, computed, inject, signal } from '@angular/core';
import { AnalysisService } from '../../analysis.service';
import { ClassificationCardComponent } from '../../components';
import {
  ChatMessageComponent,
  MyMessageComponent,
  SuggestionChipComponent,
  TextMessageBoxComponent,
  TypingLoaderComponent,
} from '@shared/components';
import { clear as clearStoredConversation, load, save } from '@shared/conversation-storage';
import { DEMO_SUGGESTIONS } from '@shared/demo-suggestions';
import { Message, QueryClassification } from '@shared/interfaces';
import Keycloak from 'keycloak-js';

const ROUTE = '/analysis/classify';

@Component({
  selector: 'app-classify-page',
  imports: [
    ChatMessageComponent,
    MyMessageComponent,
    TypingLoaderComponent,
    TextMessageBoxComponent,
    SuggestionChipComponent,
    ClassificationCardComponent,
  ],
  templateUrl: './classify-page.html',
})
export class ClassifyPage {
  public messages = signal<Message[]>([]);
  public isLoading = signal(false);
  public result = signal<QueryClassification | null>(null);
  public readonly chips = computed(() => {
    const { related, unrelated } = DEMO_SUGGESTIONS['/analysis/classify'];
    return [
      ...related.map((text, i) => ({ text, color: i === 0 ? ('primary' as const) : ('info' as const) })),
      ...unrelated.map((text) => ({ text, color: 'warning' as const })),
    ];
  });
  public hiddenChips = signal<Set<number>>(new Set());

  private analysisService = inject(AnalysisService);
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

    this.analysisService.classify(prompt).subscribe({
      next: (response) => {
        this.result.set(response);
        this.isLoading.set(false);
      },
      error: () => {
        this.messages.update(prev => [...prev, { text: 'No se pudo obtener una respuesta. Inténtalo de nuevo.', isLLM: true }]);
        this.isLoading.set(false);
        this.persist();
      },
    });
  }
}
