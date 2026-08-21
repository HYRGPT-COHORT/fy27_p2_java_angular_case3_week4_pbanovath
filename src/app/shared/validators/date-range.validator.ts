import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Group-level validator ensuring a form's endDate control is not earlier than its startDate control. */
export function dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startDate')?.value;
  const end = group.get('endDate')?.value;
  if (start && end && end < start) {
    return { dateRange: true };
  }
  return null;
}
