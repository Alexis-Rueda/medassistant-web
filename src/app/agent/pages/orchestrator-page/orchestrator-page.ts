import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { environment } from '@environments/environment';
import { ChatMessageComponent, MyMessageComponent, TypingLoaderComponent, TextMessageBoxComponent, SuggestionChipComponent } from '@shared/components';
import { DEMO_SUGGESTIONS } from '@shared/demo-suggestions';
import { Message } from '@shared/interfaces';
import { AgentService } from '../../agent.service';

@Component({
  selector: 'app-orchestrator-page',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ChatMessageComponent,
    MyMessageComponent,
    TypingLoaderComponent,
    TextMessageBoxComponent,
    SuggestionChipComponent,
  ],
  templateUrl: './orchestrator-page.html',
})
export class OrchestratorPage {
  public messages = signal<Message[]>([]);
  public isLoading = signal(false);
  public readonly chips = computed(() => {
    const { related, unrelated } = DEMO_SUGGESTIONS['/agent/orchestrator'];
    return [
      ...related.map((text, i) => ({ text, color: i === 0 ? ('primary' as const) : ('info' as const) })),
      ...unrelated.map((text) => ({ text, color: 'warning' as const })),
    ];
  });
  public hiddenChips = signal<Set<number>>(new Set());

  private agentService = inject(AgentService);

  handleSuggestion(text: string, index: number) {
    this.handleMessage(text);
    this.hiddenChips.update((hidden) => new Set(hidden).add(index));
  }

  handleMessage(prompt: string) {
    this.isLoading.set(true);
    this.messages.update(prev => [...prev, { text: prompt, isLLM: false }]);
    const messageIndex = this.messages().length;

    this.agentService.orchestrator({ prompt, model: environment.model }).subscribe({
      next: (text) => {
        this.messages.update(prev => [
          ...prev.slice(0, messageIndex),
          { text, isLLM: true },
        ]);
      },
      complete: () => this.isLoading.set(false),
      error: () => {
        this.messages.update(prev => [...prev, { text: 'No se pudo obtener una respuesta. Inténtalo de nuevo.', isLLM: true }]);
        this.isLoading.set(false);
      },
    });
  }
}
