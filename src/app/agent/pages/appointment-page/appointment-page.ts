import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { environment } from '@environments/environment';
import {
  ChatMessageComponent,
  MyMessageComponent,
  TypingLoaderComponent,
  TextMessageBoxComponent,
  SuggestionChipComponent,
} from '@shared/components';
import { clear as clearStoredConversation, load, save } from '@shared/conversation-storage';
import { DEMO_SUGGESTIONS } from '@shared/demo-suggestions';
import { Message } from '@shared/interfaces';
import Keycloak from 'keycloak-js';
import { Observable } from 'rxjs';
import { AgentService } from '../../agent.service';

const ROUTE = '/agent/appointment';

@Component({
  selector: 'app-appointment-page',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ChatMessageComponent,
    MyMessageComponent,
    TypingLoaderComponent,
    TextMessageBoxComponent,
    SuggestionChipComponent,
  ],
  templateUrl: './appointment-page.html',
})
export class AppointmentPage {
  public messages = signal<Message[]>([]);
  public isLoading = signal(false);
  public readonly showActions = signal(false);
  public readonly chips = computed(() => {
    const { related, unrelated } = DEMO_SUGGESTIONS['/agent/appointment'];
    const date = this.formatDatePlusTwo();
    return [
      ...related.map((text, i) => ({
        text: text.replace('{date}', date),
        color: i === 0 ? ('primary' as const) : ('info' as const),
      })),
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

  // showActions y isLoading no se persisten (decisión del spec)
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
    const datePlusTwo = this.formatDatePlusTwo();
    const finalPrompt = prompt.replace('{date}', datePlusTwo);

    this.showActions.set(false);
    this.isLoading.set(true);
    this.messages.update((prev) => [...prev, { text: finalPrompt, isLLM: false }]);
    this.persist();

    this.agentService.appointment({ prompt: finalPrompt, model: environment.model }).subscribe({
      next: (response) => {
        this.messages.update((prev) => [...prev, { text: response, isLLM: true }]);
        this.isLoading.set(false);
        // Solo mostrar confirm/cancel si la respuesta indica turno encontrado
        this.showActions.set(response.toLowerCase().includes('turno'));
        this.persist();
      },
      error: () => {
        this.messages.update((prev) => [
          ...prev,
          { text: 'No se pudo obtener una respuesta. Inténtalo de nuevo.', isLLM: true },
        ]);
        this.isLoading.set(false);
        this.persist();
      },
    });
  }

  handleConfirm() {
    this.runBookingAction(this.agentService.confirm());
  }

  handleCancel() {
    this.runBookingAction(this.agentService.cancel());
  }

  private runBookingAction(action$: Observable<string>) {
    this.showActions.set(false);
    this.isLoading.set(true);

    action$.subscribe({
      next: (response) => {
        this.messages.update((prev) => [...prev, { text: response, isLLM: true }]);
        this.isLoading.set(false);
        this.persist();
      },
      error: () => {
        this.messages.update((prev) => [
          ...prev,
          { text: 'No se pudo obtener una respuesta. Inténtalo de nuevo.', isLLM: true },
        ]);
        this.isLoading.set(false);
        this.persist();
      },
    });
  }

  // Equivalente en frontend a LocalDate.now().plusDays(2) en formato yyyy-MM-dd
  private formatDatePlusTwo(): string {
    const date = new Date();
    date.setDate(date.getDate() + 2);

    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${date.getFullYear()}-${month}-${day}`;
  }
}
