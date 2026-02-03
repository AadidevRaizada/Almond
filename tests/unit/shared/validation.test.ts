/**
 * Unit tests for validation utilities
 */

import {
  validateRequired,
  validateRange,
  validateEnum,
  ValidationResult,
} from '../../../src/shared/validation';

describe('Validation Utilities', () => {
  describe('validateRequired', () => {
    it('should return valid for non-empty string', () => {
      const result = validateRequired('John', 'firstName');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should return valid for number zero', () => {
      const result = validateRequired(0, 'count');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should return valid for boolean false', () => {
      const result = validateRequired(false, 'flag');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should return valid for object', () => {
      const result = validateRequired({ key: 'value' }, 'data');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should return valid for array', () => {
      const result = validateRequired([1, 2, 3], 'items');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should return invalid for null', () => {
      const result = validateRequired(null, 'firstName');

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(['firstName is required']);
    });

    it('should return invalid for undefined', () => {
      const result = validateRequired(undefined, 'firstName');

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(['firstName is required']);
    });

    it('should return invalid for empty string', () => {
      const result = validateRequired('', 'firstName');

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(['firstName is required']);
    });

    it('should include field name in error message', () => {
      const result = validateRequired(null, 'customField');

      expect(result.errors[0]).toContain('customField');
    });
  });

  describe('validateRange', () => {
    it('should return valid for number within range', () => {
      const result = validateRange(3, 2, 4, 'maxParticipants');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should return valid for number at minimum boundary', () => {
      const result = validateRange(2, 2, 4, 'maxParticipants');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should return valid for number at maximum boundary', () => {
      const result = validateRange(4, 2, 4, 'maxParticipants');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should return invalid for number below minimum', () => {
      const result = validateRange(1, 2, 4, 'maxParticipants');

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(['maxParticipants must be between 2 and 4']);
    });

    it('should return invalid for number above maximum', () => {
      const result = validateRange(5, 2, 4, 'maxParticipants');

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(['maxParticipants must be between 2 and 4']);
    });

    it('should return invalid for non-number value', () => {
      const result = validateRange('3' as unknown as number, 2, 4, 'maxParticipants');

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(['maxParticipants must be a valid number']);
    });

    it('should return invalid for NaN', () => {
      const result = validateRange(NaN, 2, 4, 'maxParticipants');

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(['maxParticipants must be a valid number']);
    });

    it('should return invalid for null', () => {
      const result = validateRange(null as unknown as number, 2, 4, 'maxParticipants');

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(['maxParticipants must be a valid number']);
    });

    it('should return invalid for undefined', () => {
      const result = validateRange(undefined as unknown as number, 2, 4, 'maxParticipants');

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(['maxParticipants must be a valid number']);
    });

    it('should handle negative ranges', () => {
      const result = validateRange(-5, -10, -1, 'temperature');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should handle decimal numbers', () => {
      const result = validateRange(3.5, 2.0, 4.0, 'rating');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should include field name and range in error message', () => {
      const result = validateRange(10, 2, 4, 'customField');

      expect(result.errors[0]).toContain('customField');
      expect(result.errors[0]).toContain('2');
      expect(result.errors[0]).toContain('4');
    });
  });

  describe('validateEnum', () => {
    it('should return valid for value in allowed list', () => {
      const result = validateEnum('coffee', ['coffee', 'walk', 'discussion'], 'type');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should return valid for first value in list', () => {
      const result = validateEnum('coffee', ['coffee', 'walk', 'discussion'], 'type');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should return valid for last value in list', () => {
      const result = validateEnum('discussion', ['coffee', 'walk', 'discussion'], 'type');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should return invalid for value not in allowed list', () => {
      const result = validateEnum('invalid', ['coffee', 'walk', 'discussion'], 'type');

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(['type must be one of: coffee, walk, discussion']);
    });

    it('should return invalid for null', () => {
      const result = validateEnum(null, ['coffee', 'walk', 'discussion'], 'type');

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(['type must be one of: coffee, walk, discussion']);
    });

    it('should return invalid for undefined', () => {
      const result = validateEnum(undefined, ['coffee', 'walk', 'discussion'], 'type');

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(['type must be one of: coffee, walk, discussion']);
    });

    it('should handle number enums', () => {
      const result = validateEnum(2, [1, 2, 3], 'status');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should return invalid for wrong type in number enum', () => {
      const result = validateEnum('2', [1, 2, 3], 'status');

      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain('status');
    });

    it('should handle boolean enums', () => {
      const result = validateEnum(true, [true, false], 'flag');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should be case-sensitive for strings', () => {
      const result = validateEnum('Coffee', ['coffee', 'walk', 'discussion'], 'type');

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(['type must be one of: coffee, walk, discussion']);
    });

    it('should handle single-value enum', () => {
      const result = validateEnum('only', ['only'], 'type');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should include field name and allowed values in error message', () => {
      const result = validateEnum('invalid', ['a', 'b', 'c'], 'customField');

      expect(result.errors[0]).toContain('customField');
      expect(result.errors[0]).toContain('a');
      expect(result.errors[0]).toContain('b');
      expect(result.errors[0]).toContain('c');
    });
  });

  describe('ValidationResult interface', () => {
    it('should have correct structure for valid result', () => {
      const result: ValidationResult = validateRequired('value', 'field');

      expect(result).toHaveProperty('valid');
      expect(result).toHaveProperty('errors');
      expect(typeof result.valid).toBe('boolean');
      expect(Array.isArray(result.errors)).toBe(true);
    });

    it('should have correct structure for invalid result', () => {
      const result: ValidationResult = validateRequired(null, 'field');

      expect(result).toHaveProperty('valid');
      expect(result).toHaveProperty('errors');
      expect(typeof result.valid).toBe('boolean');
      expect(Array.isArray(result.errors)).toBe(true);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('Edge cases', () => {
    it('should handle empty string as field name', () => {
      const result = validateRequired(null, '');

      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain('is required');
    });

    it('should handle special characters in field name', () => {
      const result = validateRequired(null, 'field-name_123');

      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain('field-name_123');
    });

    it('should handle empty allowed values array', () => {
      const result = validateEnum('value', [], 'field');

      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain('must be one of:');
    });

    it('should handle very large numbers in range', () => {
      const result = validateRange(Number.MAX_SAFE_INTEGER, 0, Number.MAX_SAFE_INTEGER, 'bigNumber');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should handle very small numbers in range', () => {
      const result = validateRange(Number.MIN_SAFE_INTEGER, Number.MIN_SAFE_INTEGER, 0, 'smallNumber');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });
  });
});
