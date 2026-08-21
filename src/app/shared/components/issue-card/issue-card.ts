import { Component, ElementRef, HostBinding, HostListener, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Issue } from '../../../core/models/issue.model';
import { UserResponse } from '../../../core/models/user.model';

/** Renders a single issue as a card, showing title, description, dates, priority and assignee. */
@Component({
  selector: 'app-issue-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './issue-card.html',
  styleUrl: './issue-card.css',
})
export class IssueCard {
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  @Input({ required: true }) issue!: Issue;
  @Input() assignee: UserResponse | null = null;

  // Makes the card focusable and activatable from the keyboard, matching its mouse click behavior.
  @HostBinding('attr.tabindex') readonly tabindex = 0;
  @HostBinding('attr.role') readonly role = 'button';

  @HostBinding('attr.aria-label')
  get ariaLabel(): string {
    return `Open issue: ${this.issue.summary}`;
  }

  readonly avatarFailed = signal(false);

  get priorityClass(): string {
    return `priority-${this.issue.priority.toLowerCase()}`;
  }

  get initials(): string {
    const name = this.assignee?.name?.trim();
    if (!name) {
      return '?';
    }
    const parts = name.split(/\s+/);
    const first = parts[0]?.[0] ?? '';
    const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
    return (first + last).toUpperCase();
  }

  onAvatarError(): void {
    this.avatarFailed.set(true);
  }

  @HostListener('keydown.enter', ['$event'])
  @HostListener('keydown.space', ['$event'])
  activateFromKeyboard(event: Event): void {
    event.preventDefault();
    this.elementRef.nativeElement.click();
  }
}
