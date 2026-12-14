import { Component, computed, inject, signal } from '@angular/core';
import { AnalysisService } from '../../analysis.service';
import { SymptomAnalysisCardComponent } from '../../components';
import {
  ChatMessageComponent,
  MyMessageComponent,
  SuggestionChipComponent,
  TextMessageBoxComponent,
  TypingLoaderComponent,
} from '@shared/components';
import { DEMO_SUGGESTIONS } from '@shared/demo-suggestions';
import { Message, SymptomAnalysis } from '@shared/interfaces';

@Component({
  selector: 'app-symptoms-page',
  imports: [
    ChatMessageComponent,
    MyMessageComponent,
    TypingLoaderComponent,
    TextMessageBoxComponent,
    SuggestionChipComponent,
    SymptomAnalysisCardComponent,
  ],
  templateUrl: './symptoms-page.html',
})
export class SymptomsPage {
  public messages = signal<Message[]>([]);
  public isLoading = signal(false);
  public result = signal<SymptomAnalysis | null>(null);
  public readonly chips = computed(() => {
    const { related, unrelated } = DEMO_SUGGESTIONS['/analysis/symptoms'];
    return [
      ...related.map((text, i) => ({ text, color: i === 0 ? ('primary' as const) : ('info' as const) })),
      ...unrelated.map((text) => ({ text, color: 'warning' as const })),
    ];
  });
  public hiddenChips = signal<Set<number>>(new Set());

  private analysisService = inject(AnalysisService);

  handleSuggestion(text: string, index: number) {
    this.handleMessage(text);
    this.hiddenChips.update((hidden) => new Set(hidden).add(index));
  }

  handleMessage(prompt: string) {
    this.isLoading.set(true);
    this.messages.update(prev => [...prev, { text: prompt, isLLM: false }]);

    this.analysisService.symptoms(prompt).subscribe({
      next: (response) => {
        this.result.set(response);
        this.isLoading.set(false);
      },
      error: () => {
        this.messages.update(prev => [...prev, { text: 'No se pudo obtener una respuesta. Inténtalo de nuevo.', isLLM: true }]);
        this.isLoading.set(false);
      },
    });
  }
}
