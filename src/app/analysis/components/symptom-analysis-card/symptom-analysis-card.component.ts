import { Component, computed, input } from '@angular/core';
import { SymptomAnalysis } from '@shared/interfaces';
import { severityBadgeClass } from '../severity-badge';

@Component({
  selector: 'app-symptom-analysis-card',
  template: `
    <article
      class="card bg-base-100 shadow-sm border border-base-300"
      aria-label="Análisis de síntomas"
    >
      <div class="card-body gap-3">
        <header class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="card-title text-base">Análisis de síntomas</h3>
          <span [class]="urgencyBadgeClass()">Urgencia: {{ analysis().urgencyLevel }}</span>
        </header>

        <section aria-label="Síntomas identificados">
          <h4 class="font-semibold mb-1">Síntomas identificados</h4>
          <ul class="list-disc pl-5 text-sm">
            @for (symptom of analysis().identifiedSymptoms; track symptom) {
              <li>{{ symptom }}</li>
            }
          </ul>
        </section>

        <section aria-label="Condiciones posibles">
          <h4 class="font-semibold mb-1">Condiciones posibles</h4>
          <ul class="grid gap-2">
            @for (condition of analysis().possibleConditions; track $index) {
              <li class="rounded-box border border-base-300 p-2 text-sm">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-medium">{{ condition.name }}</span>
                  <span [class]="severityClass(condition.severity)">{{ condition.severity }}</span>
                </div>
                <p class="mt-1">{{ condition.description }}</p>
              </li>
            }
          </ul>
        </section>

        <section aria-label="Recomendación">
          <h4 class="font-semibold mb-1">Recomendación</h4>
          <p class="text-sm">{{ analysis().recommendation }}</p>
        </section>
      </div>
    </article>
  `,
})
export class SymptomAnalysisCardComponent {

  analysis = input.required<SymptomAnalysis>();

  urgencyBadgeClass = computed(() => severityBadgeClass(this.analysis().urgencyLevel));

  severityClass = severityBadgeClass;

}
