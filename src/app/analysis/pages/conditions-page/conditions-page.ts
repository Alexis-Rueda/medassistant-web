import { Component, inject, signal } from '@angular/core';
import { AnalysisService } from '../../analysis.service';
import { ConditionCardComponent } from '../../components';
import {
  ChatMessageComponent,
  MyMessageComponent,
  SuggestionChipComponent,
  TextMessageBoxComponent,
  TypingLoaderComponent,
} from '@shared/components';
import { DEMO_SUGGESTIONS } from '@shared/demo-suggestions';
import { ConditionSummary, Message } from '@shared/interfaces';

@Component({
  selector: 'app-conditions-page',
  imports: [
    ChatMessageComponent,
    MyMessageComponent,
    TypingLoaderComponent,
    TextMessageBoxComponent,
    SuggestionChipComponent,
    ConditionCardComponent,
  ],
  templateUrl: './conditions-page.html',
})
export class ConditionsPage {
  public messages = signal<Message[]>([]);
  public isLoading = signal(false);
  public result = signal<ConditionSummary[] | null>(null);
  public readonly suggestion = DEMO_SUGGESTIONS['/analysis/conditions'];
  public chipVisible = signal(true);

  private analysisService = inject(AnalysisService);

  handleSuggestion() {
    this.handleMessage(this.suggestion);
    this.chipVisible.set(false);
  }

  handleMessage(prompt: string) {
    this.isLoading.set(true);
    this.messages.update(prev => [...prev, { text: prompt, isLLM: false }]);

    this.analysisService.conditions(prompt).subscribe({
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
