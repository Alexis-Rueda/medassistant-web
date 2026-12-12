import { Component, computed, input } from '@angular/core';
import { ConditionSummary } from '@shared/interfaces';
import { severityBadgeClass } from '../severity-badge';

@Component({
  selector: 'app-condition-card',
  template: `
    <article
      class="card bg-base-100 shadow-sm border border-base-300"
      [attr.aria-label]="'Resumen de ' + condition().conditionName"
    >
      <div class="card-body gap-3">
        <header class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="card-title text-base">{{ condition().conditionName }}</h3>
          <span [class]="badgeClass()">{{ condition().severity }}</span>
        </header>

        <p class="text-sm">{{ condition().description }}</p>

        <section aria-label="Síntomas comunes">
          <h4 class="font-semibold mb-1">Síntomas comunes</h4>
          <p class="text-sm">{{ condition().commonSymptoms }}</p>
        </section>

        <section aria-label="Cuándo ver al médico">
          <h4 class="font-semibold mb-1">Cuándo ver al médico</h4>
          <p class="text-sm">{{ condition().whenToSeeDoctor }}</p>
        </section>
      </div>
    </article>
  `,
})
export class ConditionCardComponent {

  condition = input.required<ConditionSummary>();

  badgeClass = computed(() => severityBadgeClass(this.condition().severity));

}
