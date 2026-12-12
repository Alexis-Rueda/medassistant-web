import { Component, input } from '@angular/core';
import { QueryClassification } from '@shared/interfaces';

@Component({
  selector: 'app-classification-card',
  template: `
    <article
      class="card bg-base-100 shadow-sm border border-base-300"
      aria-label="Clasificación de la consulta"
    >
      <div class="card-body gap-3">
        <header class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="card-title text-base">Clasificación de la consulta</h3>
          <span class="badge badge-outline">{{ classification().type }}</span>
        </header>

        <section aria-label="Motivo">
          <h4 class="font-semibold mb-1">Motivo</h4>
          <p class="text-sm">{{ classification().reason }}</p>
        </section>
      </div>
    </article>
  `,
})
export class ClassificationCardComponent {

  classification = input.required<QueryClassification>();

}
