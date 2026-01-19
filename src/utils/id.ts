/**
 * ID Generation Utility
 * Generates unique, predictable IDs for elements
 */

export function generateId(prefix: string = 'id'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function generateTableRowId(index: number): string {
  return `row-${index}`;
}

export function generateModalId(type: string): string {
  return `modal-${type}-${Date.now()}`;
}

export function generateRatingGroupId(category: string): string {
  return `rating-${category}`;
}

export function generateFormFieldId(fieldName: string): string {
  return `field-${fieldName}`;
}
