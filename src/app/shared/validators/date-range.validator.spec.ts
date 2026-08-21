import { describe, expect, it } from 'vitest';
import { FormControl, FormGroup } from '@angular/forms';
import { dateRangeValidator } from './date-range.validator';

function buildGroup(startDate: string, endDate: string): FormGroup {
  return new FormGroup({
    startDate: new FormControl(startDate),
    endDate: new FormControl(endDate),
  });
}

describe('dateRangeValidator', () => {
  it('returns null when endDate is after startDate', () => {
    expect(dateRangeValidator(buildGroup('2026-01-01', '2026-12-31'))).toBeNull();
  });

  it('returns null when endDate equals startDate', () => {
    expect(dateRangeValidator(buildGroup('2026-01-01', '2026-01-01'))).toBeNull();
  });

  it('returns dateRange error when endDate is before startDate', () => {
    expect(dateRangeValidator(buildGroup('2026-12-31', '2026-01-01'))).toEqual({ dateRange: true });
  });

  it('returns null when either date is missing', () => {
    expect(dateRangeValidator(buildGroup('', '2026-01-01'))).toBeNull();
    expect(dateRangeValidator(buildGroup('2026-01-01', ''))).toBeNull();
  });
});
