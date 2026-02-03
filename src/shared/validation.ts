/**
 * Validation utilities for input sanitization and validation
 * 
 * This module provides reusable validation functions that return structured
 * validation results, making it easy to collect and report multiple validation
 * errors in a consistent format.
 */

/**
 * Result of a validation operation
 */
export interface ValidationResult {
  /** Whether the validation passed */
  valid: boolean;
  /** Array of error messages (empty if valid) */
  errors: string[];
}

/**
 * Validates that a value is not null, undefined, or empty string
 * 
 * @param value - The value to validate
 * @param fieldName - The name of the field being validated (for error messages)
 * @returns A validation result indicating success or failure
 * 
 * @example
 * ```typescript
 * const result = validateRequired('John', 'firstName');
 * // Returns: { valid: true, errors: [] }
 * 
 * const result2 = validateRequired(null, 'firstName');
 * // Returns: { valid: false, errors: ['firstName is required'] }
 * ```
 */
export function validateRequired(value: unknown, fieldName: string): ValidationResult {
  if (value === null || value === undefined || value === '') {
    return {
      valid: false,
      errors: [`${fieldName} is required`],
    };
  }

  return {
    valid: true,
    errors: [],
  };
}

/**
 * Validates that a number is within a specified range (inclusive)
 * 
 * @param value - The number to validate
 * @param min - The minimum allowed value (inclusive)
 * @param max - The maximum allowed value (inclusive)
 * @param fieldName - The name of the field being validated (for error messages)
 * @returns A validation result indicating success or failure
 * 
 * @example
 * ```typescript
 * const result = validateRange(3, 2, 4, 'maxParticipants');
 * // Returns: { valid: true, errors: [] }
 * 
 * const result2 = validateRange(5, 2, 4, 'maxParticipants');
 * // Returns: { valid: false, errors: ['maxParticipants must be between 2 and 4'] }
 * ```
 */
export function validateRange(
  value: number,
  min: number,
  max: number,
  fieldName: string
): ValidationResult {
  if (typeof value !== 'number' || isNaN(value)) {
    return {
      valid: false,
      errors: [`${fieldName} must be a valid number`],
    };
  }

  if (value < min || value > max) {
    return {
      valid: false,
      errors: [`${fieldName} must be between ${min} and ${max}`],
    };
  }

  return {
    valid: true,
    errors: [],
  };
}

/**
 * Validates that a value is one of the allowed enum values
 * 
 * @template T - The type of the enum values
 * @param value - The value to validate
 * @param allowedValues - Array of allowed values
 * @param fieldName - The name of the field being validated (for error messages)
 * @returns A validation result indicating success or failure
 * 
 * @example
 * ```typescript
 * const result = validateEnum('coffee', ['coffee', 'walk', 'discussion'], 'type');
 * // Returns: { valid: true, errors: [] }
 * 
 * const result2 = validateEnum('invalid', ['coffee', 'walk', 'discussion'], 'type');
 * // Returns: { valid: false, errors: ['type must be one of: coffee, walk, discussion'] }
 * ```
 */
export function validateEnum<T>(
  value: unknown,
  allowedValues: T[],
  fieldName: string
): ValidationResult {
  if (!allowedValues.includes(value as T)) {
    return {
      valid: false,
      errors: [`${fieldName} must be one of: ${allowedValues.join(', ')}`],
    };
  }

  return {
    valid: true,
    errors: [],
  };
}
