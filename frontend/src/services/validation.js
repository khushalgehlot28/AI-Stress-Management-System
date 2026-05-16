// Enhanced form validation utilities with comprehensive error handling

/**
 * Required field validation
 * @param {*} value - Value to check
 * @returns {string|null} Error message or null if valid
 */
export function required(value) {
  return value === undefined || value === null || String(value).trim() === "" 
    ? "This field is required" 
    : null;
}

/**
 * Email format validation
 * @param {string} value - Email to validate
 * @returns {string|null} Error message or null if valid
 */
export function isEmail(value) {
  if (!value) return "Email is required";
  
  // RFC 5322 compliant email validation
  const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([\da-z\-]*[a-z\d]\.)+[a-z]{2,}))$/i;
  return re.test(String(value).toLowerCase()) 
    ? null 
    : "Invalid email address";
}

/**
 * Minimum length validation
 * @param {number} min - Minimum length required
 * @returns {function} Validator function
 */
export function minLength(min) {
  return (value) => {
    if (!value) return `Minimum ${min} characters required`;
    return value.length >= min ? null : `Minimum ${min} characters required`;
  };
}

/**
 * Maximum length validation
 * @param {number} max - Maximum length allowed
 * @returns {function} Validator function
 */
export function maxLength(max) {
  return (value) => {
    if (!value) return null;
    return value.length <= max ? null : `Maximum ${max} characters allowed`;
  };
}

/**
 * Password strength validation
 * @param {string} password - Password to validate
 * @returns {string|null} Error message or null if valid
 */
export function validatePassword(password) {
  if (!password) return "Password is required";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (!/[A-Z]/.test(password)) return "Password must contain an uppercase letter";
  if (!/[a-z]/.test(password)) return "Password must contain a lowercase letter";
  if (!/[0-9]/.test(password)) return "Password must contain a number";
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) return "Password must contain a special character";
  return null;
}

/**
 * Password confirmation validation
 * @param {string} password - Original password
 * @param {string} confirm - Confirmation password
 * @returns {string|null} Error message or null if valid
 */
export function passwordMatch(password, confirm) {
  if (!password || !confirm) return "Both password fields are required";
  return password === confirm ? null : "Passwords do not match";
}

/**
 * Age validation
 * @param {number} age - Age to validate
 * @returns {string|null} Error message or null if valid
 */
export function validateAge(age) {
  const ageNum = parseInt(age);
  if (isNaN(ageNum)) return "Age must be a number";
  if (ageNum < 13) return "Must be at least 13 years old";
  if (ageNum > 120) return "Please enter a valid age";
  return null;
}

/**
 * Phone number validation
 * @param {string} phone - Phone number to validate
 * @returns {string|null} Error message or null if valid
 */
export function validatePhone(phone) {
  if (!phone) return null; // Phone is optional
  
  const cleaned = phone.replace(/[\s\-\(\)\.+]/g, '');
  if (!cleaned.match(/^\d+$/)) return "Phone must contain only digits and formatting characters";
  if (cleaned.length < 10 || cleaned.length > 15) return "Phone must be 10-15 digits";
  return null;
}

/**
 * Stress score validation  
 * @param {number} score - Score to validate
 * @returns {string|null} Error message or null if valid
 */
export function validateStressScore(score) {
  const scoreNum = parseInt(score);
  if (isNaN(scoreNum)) return "Stress score must be a number";
  if (scoreNum < 0 || scoreNum > 10) return "Stress score must be between 0 and 10";
  return null;
}

/**
 * Gender validation
 * @param {string} gender - Gender to validate
 * @returns {string|null} Error message or null if valid
 */
export function validateGender(gender) {
  const validGenders = ["Male", "Female", "Other", "Prefer not to say"];
  return validGenders.includes(gender) ? null : "Please select a valid gender";
}

/**
 * Name validation
 * @param {string} name - Name to validate
 * @returns {string|null} Error message or null if valid
 */
export function validateName(name) {
  if (!name) return "Name is required";
  if (name.length < 2) return "Name must be at least 2 characters";
  if (name.length > 100) return "Name must not exceed 100 characters";
  if (!/^[a-zA-Z\s-'\.]+$/.test(name)) return "Name contains invalid characters";
  return null;
}

/**
 * Validate all form fields
 * @param {object} formData - Form data to validate
 * @param {object} validators - Field validators mapping
 * @returns {object} Object with field errors
 */
export function validateForm(formData, validators) {
  const errors = {};
  
  for (const [field, validator] of Object.entries(validators)) {
    if (typeof validator === "function") {
      const error = validator(formData[field]);
      if (error) {
        errors[field] = error;
      }
    }
  }
  
  return errors;
}

/**
 * Check if there are any validation errors
 * @param {object} errors - Errors object
 * @returns {boolean} True if has errors
 */
export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

/**
 * Format validation errors for display
 * @param {object} errors - Validation errors
 * @returns {string} Formatted error message
 */
export function formatErrors(errors) {
  return Object.values(errors).join(", ");
}
