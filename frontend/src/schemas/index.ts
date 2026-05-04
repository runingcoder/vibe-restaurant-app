/**
 * =============================================================================
 * ZOD VALIDATION SCHEMAS - schemas/index.ts
 * =============================================================================
 * 
 * Zod is a TypeScript-first schema validation library. It allows us to:
 * 1. Define the shape of data (like TypeScript interfaces, but at runtime)
 * 2. Validate form inputs before sending to the API
 * 3. Parse and transform API responses
 * 4. Generate TypeScript types from schemas (z.infer<typeof schema>)
 * 
 * WHY ZOD?
 * - TypeScript interfaces only exist at compile time, not runtime
 * - Zod validates data AT RUNTIME (when the app is running)
 * - Catches invalid API responses or form inputs
 * - Great error messages for form validation
 * 
 * PATTERN:
 * 1. Define a schema with z.object({...})
 * 2. Use .parse(data) to validate and throw on error
 * 3. Use .safeParse(data) to validate and return { success, data, error }
 */

import { z } from 'zod';

// =============================================================================
// LOGIN SCHEMA
// =============================================================================

/**
 * Schema for login form validation
 * 
 * z.string() - Must be a string
 * .min(1, 'message') - Minimum length with custom error message
 * .email() - Must be valid email format (if we used email login)
 */
export const loginSchema = z.object({
  username: z
    .string()
    .min(1, 'Username is required')
    .min(3, 'Username must be at least 3 characters'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

// Generate TypeScript type from the schema
// This ensures our form data matches what we validate
export type LoginFormData = z.infer<typeof loginSchema>;

// =============================================================================
// USER SCHEMAS
// =============================================================================

/**
 * Schema for creating a new user
 * 
 * .refine() - Custom validation logic
 * We use it to check that password and password_confirm match
 */
export const userCreateSchema = z.object({
  username: z
    .string()
    .min(1, 'Username is required')
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username too long'),
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters'),
  password_confirm: z
    .string()
    .min(1, 'Please confirm your password'),
  first_name: z
    .string()
    .min(1, 'First name is required'),
  last_name: z
    .string()
    .min(1, 'Last name is required'),
  role: z.enum(['admin', 'manager', 'waiter', 'chef'], {
    errorMap: () => ({ message: 'Please select a role' }),
  }),
  phone: z.string().optional(),
  avatar_emoji: z.string().optional(),
}).refine((data) => data.password === data.password_confirm, {
  message: 'Passwords do not match',
  path: ['password_confirm'], // Error will appear on this field
});

export type UserCreateFormData = z.infer<typeof userCreateSchema>;

/**
 * Schema for updating a user (no password required)
 */
export const userUpdateSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .optional(),
  email: z
    .string()
    .email('Invalid email address')
    .optional(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  role: z.enum(['admin', 'manager', 'waiter', 'chef']).optional(),
  phone: z.string().optional(),
  avatar_emoji: z.string().optional(),
  is_active: z.boolean().optional(),
});

export type UserUpdateFormData = z.infer<typeof userUpdateSchema>;

// =============================================================================
// MENU ITEM SCHEMAS
// =============================================================================

/**
 * Schema for creating/editing menu items
 * 
 * z.coerce.number() - Coerces string input to number
 * Useful for form inputs which always return strings
 */
export const menuItemSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(200, 'Name too long'),
  description: z.string().optional(),
  price: z
    .coerce  // Coerce string to number (form inputs are strings)
    .number()
    .positive('Price must be positive')
    .multipleOf(0.01, 'Price can have max 2 decimal places'),
  category: z
    .coerce
    .number()
    .positive('Please select a category'),
  image_emoji: z.string().optional(),
  is_available: z.boolean().default(true),
  preparation_time: z
    .coerce
    .number()
    .int('Must be a whole number')
    .positive('Must be positive')
    .default(15),
});

export type MenuItemFormData = z.infer<typeof menuItemSchema>;

// =============================================================================
// TABLE SCHEMAS
// =============================================================================

export const tableSchema = z.object({
  number: z
    .coerce
    .number()
    .int('Table number must be a whole number')
    .positive('Table number must be positive'),
  capacity: z
    .coerce
    .number()
    .int('Capacity must be a whole number')
    .positive('Capacity must be positive')
    .max(20, 'Maximum capacity is 20'),
  status: z.enum(['available', 'occupied', 'reserved', 'maintenance']).default('available'),
  location: z.string().optional(),
});

export type TableFormData = z.infer<typeof tableSchema>;

// =============================================================================
// ORDER SCHEMAS
// =============================================================================

export const orderItemSchema = z.object({
  menu_item_id: z.number().positive('Please select a menu item'),
  quantity: z.number().int().positive().default(1),
  notes: z.string().optional(),
});

export const orderCreateSchema = z.object({
  table: z.coerce.number().positive('Please select a table'),
  notes: z.string().optional(),
  items: z.array(orderItemSchema).min(1, 'Order must have at least one item'),
});

export type OrderCreateFormData = z.infer<typeof orderCreateSchema>;

// =============================================================================
// CATEGORY SCHEMAS
// =============================================================================

export const categorySchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name too long'),
  emoji: z.string().optional(),
  description: z.string().optional(),
  is_active: z.boolean().default(true),
});

export type CategoryFormData = z.infer<typeof categorySchema>;

// =============================================================================
// HELPER: Validate form data with nice error handling
// =============================================================================

/**
 * Helper function to validate form data and extract errors
 * 
 * Returns either:
 * - { success: true, data: validatedData }
 * - { success: false, errors: { fieldName: 'error message' } }
 * 
 * @example
 * const result = validateForm(loginSchema, { username: '', password: '' });
 * if (!result.success) {
 *   console.log(result.errors); // { username: 'Username is required' }
 * }
 */
export function validateForm<T extends z.ZodSchema>(
  schema: T,
  data: unknown
): { success: true; data: z.infer<T> } | { success: false; errors: Record<string, string> } {
  const result = schema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  }
  
  // Convert Zod errors to a simple { field: message } object
  const errors: Record<string, string> = {};
  result.error.errors.forEach((err) => {
    const field = err.path.join('.');
    if (!errors[field]) {
      errors[field] = err.message;
    }
  });
  
  return { success: false, errors };
}
