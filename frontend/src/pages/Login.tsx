/**
 * =============================================================================
 * LOGIN PAGE - pages/Login.tsx
 * =============================================================================
 * 
 * Login form with Zod validation.
 * 
 * FORM HANDLING IN REACT:
 * =======================
 * There are several ways to handle forms in React:
 * 
 * 1. CONTROLLED COMPONENTS (what we use here)
 *    - Form values stored in useState
 *    - onChange updates state on every keystroke
 *    - Pros: Easy to validate, transform, and access values
 *    - Cons: More re-renders (usually not a problem)
 * 
 * 2. UNCONTROLLED COMPONENTS (using refs)
 *    - Form values stored in DOM
 *    - Access via useRef on submit
 *    - Pros: Fewer re-renders
 *    - Cons: Harder to validate in real-time
 * 
 * 3. FORM LIBRARIES (React Hook Form, Formik)
 *    - Handle validation, errors, and submission
 *    - Pros: Less boilerplate, optimized re-renders
 *    - Cons: Learning curve, extra dependency
 * 
 * For this learning project, we use controlled components to be explicit
 * about what's happening. You can upgrade to React Hook Form later.
 */

import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { loginSchema, validateForm } from '../schemas';
import { LoadingButton } from '../components/LoadingSpinner';

function Login() {
  /**
   * FORM STATE
   * 
   * We keep form data in a single object instead of separate useState calls.
   * This makes it easier to reset the form and pass data around.
   */
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  /**
   * ERROR STATE
   * 
   * Object mapping field names to error messages.
   * Populated by Zod validation before submission.
   */
  const [errors, setErrors] = useState<Record<string, string>>({});

  /**
   * GET AUTH ACTIONS
   * 
   * useAuth() returns login function and loading state.
   * login() handles the API call and redirect on success.
   */
  const { login, isLoggingIn } = useAuth();

  /**
   * HANDLE INPUT CHANGE
   * 
   * Generic handler for all inputs. Uses input's name attribute
   * to update the correct field in formData.
   * 
   * Also clears any error for the field being edited.
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Update form data
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  /**
   * HANDLE FORM SUBMIT
   * 
   * 1. Prevent default form submission (which would reload the page)
   * 2. Validate form data with Zod
   * 3. If invalid: set errors and stop
   * 4. If valid: call login API
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate with Zod
    const result = validateForm(loginSchema, formData);
    
    if (!result.success) {
      // Set validation errors
      setErrors(result.errors);
      return;
    }
    
    // Form is valid - attempt login
    // useAuth's login function handles success/error toasts and redirect
    login(result.data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 
                    flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* LOGO / HEADER */}
        <div className="text-center mb-8">
          <span className="text-6xl">🍜</span>
          <h1 className="text-3xl font-bold text-gray-800 mt-4">
            Yummy Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Sign in to manage your restaurant
          </p>
        </div>

        {/* LOGIN FORM CARD */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <form onSubmit={handleSubmit}>
            {/* USERNAME FIELD */}
            <div className="mb-4">
              <label htmlFor="username" className="label">
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className={`input ${errors.username ? 'border-red-500' : ''}`}
                placeholder="Enter your username"
                autoComplete="username"
              />
              {/* ERROR MESSAGE */}
              {errors.username && (
                <p className="text-red-500 text-sm mt-1">{errors.username}</p>
              )}
            </div>

            {/* PASSWORD FIELD */}
            <div className="mb-6">
              <label htmlFor="password" className="label">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`input ${errors.password ? 'border-red-500' : ''}`}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password}</p>
              )}
            </div>

            {/* SUBMIT BUTTON */}
            <LoadingButton
              type="submit"
              isLoading={isLoggingIn}
              className="btn-primary w-full py-3 text-lg"
            >
              Sign In
            </LoadingButton>
          </form>

          {/* DEMO CREDENTIALS */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 text-center">
              <strong>Demo credentials:</strong>
              <br />
              Username: <code className="bg-gray-200 px-1 rounded">admin</code>
              <br />
              Password: <code className="bg-gray-200 px-1 rounded">admin123</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
