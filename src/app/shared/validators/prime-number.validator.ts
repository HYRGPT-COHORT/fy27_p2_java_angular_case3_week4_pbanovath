import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Validates that a form control's numeric value is a prime number (used for Story Point). */
export function primeNumberValidator(control: AbstractControl): ValidationErrors | null {
  const value = Number(control.value);
  if (!control.value || !Number.isInteger(value) || value < 2) {
    return { prime: true };
  }
  for (let i = 2; i <= Math.sqrt(value); i++) {
    if (value % i === 0) {
      return { prime: true };
    }
  }
  return null;
}
