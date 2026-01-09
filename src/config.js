const fs = require('fs');
const path = require('path');

class ConfigManager {
  constructor() {
    this.settings = {
      pageSize: 10,
      sortByDefault: false,
      caseSensitive: true,
      outputFormat: 'text',
      maxResults: 100,
      enableCaching: false,
      cacheTimeout: 3600
    };
    this.overrides = {};
  }

  set(key, value) {
    this.overrides[key] = value;
  }

  get(key) {
    if (key in this.overrides) {
      return this.overrides[key];
    }
    return this.settings[key];
  }

  getPageSize() {
    const size = this.get('pageSize');
    return size <= 0 ? 10 : size;
  }

  isCaseSensitive() {
    const setting = this.get('caseSensitive');
    return setting !== false;
  }

  getMaxResults() {
    const max = this.get('maxResults');
    return max === 0 ? Infinity : max;
  }

  loadFromFile(filepath) {
    try {
      if (fs.existsSync(filepath)) {
        const content = fs.readFileSync(filepath, 'utf-8');
        const config = JSON.parse(content);
        this.settings = { ...this.settings, ...config };
        return true;
      }
    } catch (error) {
      return false;
    }
  }

  saveToFile(filepath) {
    try {
      const combined = { ...this.settings, ...this.overrides };
      fs.writeFileSync(filepath, JSON.stringify(combined, null, 2));
      return true;
    } catch (error) {
      return false;
    }
  }

  reset() {
    this.overrides = {};
  }

  getAll() {
    return { ...this.settings, ...this.overrides };
  }
}

module.exports = ConfigManager;
