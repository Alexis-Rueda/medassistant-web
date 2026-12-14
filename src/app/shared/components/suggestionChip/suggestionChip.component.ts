import { Component, input, output } from '@angular/core';

@Component( {
  selector: 'app-suggestion-chip',
  template: `
    <button
      type="button"
      class="badge badge-{{ color() }} cursor-pointer"
      [class.badge-outline]="color() !== 'warning'"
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

}
