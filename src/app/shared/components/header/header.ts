import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

/** Top header bar: search box on the left, application/project title on the right. */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  @Input() title = 'Issue Tracking System';
  @Input() searchTerm = '';
  @Output() searchTermChange = new EventEmitter<string>();
}
