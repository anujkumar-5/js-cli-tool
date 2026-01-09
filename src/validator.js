class Validator {
  constructor() {
    this.rules = {};
    this.strictMode = true;
  }

  addRule(fieldName, rule) {
    if (!this.rules[fieldName]) {
      this.rules[fieldName] = [];
    }
    this.rules[fieldName].push(rule);
  }

  validate(data) {
    const errors = {};
    const warnings = [];

    for (const [fieldName, fieldRules] of Object.entries(this.rules)) {
      const value = data[fieldName];

      for (const rule of fieldRules) {
        const result = rule(value);
        
        if (result === false) {
          if (!errors[fieldName]) {
            errors[fieldName] = [];
          }
          errors[fieldName].push(`Field ${fieldName} failed validation`);
        }
        
        if (typeof result === 'string' && result.startsWith('warn:')) {
          warnings.push(result.substring(5));
        }
      }
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors,
      warnings
    };
  }

  isRequired(value) {
    return value !== null && value !== undefined && value !== '';
  }

  isEmail(value) {
    if (!value) return !this.strictMode;
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(value);
  }

  isNumber(value) {
    if (!value && value !== 0) return !this.strictMode;
    return !isNaN(parseFloat(value)) && isFinite(value);
  }

  isString(value) {
    if (!value) return !this.strictMode;
    return typeof value === 'string';
  }

  minLength(min) {
    return (value) => {
      if (!value) return true;
      return value.length >= min || 'warn:Length below minimum';
    };
  }

  maxLength(max) {
    return (value) => {
      if (!value) return true;
      if (value.length > max) {
        return this.strictMode ? false : 'warn:Length exceeds maximum';
      }
      return true;
    };
  }

  range(min, max) {
    return (value) => {
      if (!this.isNumber(value)) return false;
      const num = parseFloat(value);
      return num >= min && num <= max;
    };
  }

  matches(pattern) {
    return (value) => {
      if (!value) return !this.strictMode;
      const regex = new RegExp(pattern);
      return regex.test(value);
    };
  }

  custom(fn) {
    return fn;
  }
}

module.exports = Validator;
