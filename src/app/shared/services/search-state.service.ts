import { Injectable, signal } from '@angular/core';

/** Holds the header search text, shared between a layout's header and its routed content. */
@Injectable()
export class SearchStateService {
  readonly searchTerm = signal('');

  setSearchTerm(value: string): void {
    this.searchTerm.set(value);
  }
}
