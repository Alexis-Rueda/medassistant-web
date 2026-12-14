import { Component, computed, input, output } from '@angular/core';

// Clases completas como literales: Tailwind v4 solo genera CSS para texto visible en el fuente.
// Sólidos (sin outline): outline no alcanza contraste WCAG AA en primary/info/warning sobre blanco.
const COLOR_CLASSES: Record<'primary' | 'info' | 'warning', string> = {
  primary: 'badge badge-primary cursor-pointer',
  info: 'badge badge-info cursor-pointer',
  warning: 'badge badge-warning cursor-pointer',
};

@Component( {
  selector: 'app-suggestion-chip',
  template: `
    <button
      type="button"
      [class]="classes()"
      (click)="send.emit()"
    >
      {{ text() }}
    </button>
  `,
} )
export class SuggestionChipComponent {

  text = input.required<string>();

  color = input<'primary' | 'info' | 'warning'>( 'primary' );

  send = output<void>();

  protected readonly classes = computed( () => COLOR_CLASSES[this.color()] );

}
