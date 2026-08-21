import { describe, expect, it } from 'vitest';
import { FormControl } from '@angular/forms';
import { primeNumberValidator } from './prime-number.validator';

describe('primeNumberValidator', () => {
  it.each([2, 3, 5, 7, 11, 13, 97])('accepts prime number %i', (value) => {
    expect(primeNumberValidator(new FormControl(value))).toBeNull();
  });

  it.each([1, 4, 6, 8, 9, 10, 100])('rejects non-prime number %i', (value) => {
    expect(primeNumberValidator(new FormControl(value))).toEqual({ prime: true });
  });

  it('rejects zero and negative numbers', () => {
    expect(primeNumberValidator(new FormControl(0))).toEqual({ prime: true });
    expect(primeNumberValidator(new FormControl(-5))).toEqual({ prime: true });
  });

  it('rejects non-integer values', () => {
    expect(primeNumberValidator(new FormControl(3.5))).toEqual({ prime: true });
  });

  it('rejects empty/blank input', () => {
    expect(primeNumberValidator(new FormControl(''))).toEqual({ prime: true });
    expect(primeNumberValidator(new FormControl(null))).toEqual({ prime: true });
  });
});
