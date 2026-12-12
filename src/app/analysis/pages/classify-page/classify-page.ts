import { Component, inject, signal } from '@angular/core';
import { AnalysisService } from '../../analysis.service';
import { ClassificationCardComponent } from '../../components';
import {
  ChatMessageComponent,
  MyMessageComponent,
  SuggestionChipComponent,
  TextMessageBoxComponent,
  TypingLoaderComponent,
} from '@shared/components';
import { DEMO_SUGGESTIONS } from '@shared/demo-suggestions';
import { Message, QueryClassification } from '@shared/interfaces';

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
  public readonly suggestion = DEMO_SUGGESTIONS['/analysis/classify'];
  public chipVisible = signal(true);

  private analysisService = inject(AnalysisService);

  handleSuggestion() {
    this.handleMessage(this.suggestion);
    this.chipVisible.set(false);
  }

  handleMessage(prompt: string) {
    this.isLoading.set(true);
    this.messages.update(prev => [...prev, { text: prompt, isLLM: false }]);

    this.analysisService.classify(prompt).subscribe({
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
