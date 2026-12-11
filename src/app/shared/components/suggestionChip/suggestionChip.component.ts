import { Component, input, output } from '@angular/core';

@Component( {
  selector: 'app-suggestion-chip',
  template: `
    <button
      type="button"
      class="btn btn-outline btn-sm rounded-full"
      (click)="send.emit()"
    >
      {{ text() }}
    </button>
  `,
} )
export class SuggestionChipComponent {

  text = input.required<string>();

  send = output<void>();

}
