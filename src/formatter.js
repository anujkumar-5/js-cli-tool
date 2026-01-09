class Formatter {
  constructor() {
    this.dateFormat = 'ISO';
    this.numberPrecision = 2;
    this.columnWidth = 20;
    this.padDirection = 'left';
  }

  formatDate(date) {
    if (this.dateFormat === 'ISO') {
      return new Date(date).toISOString();
    }
    
    if (this.dateFormat === 'short') {
      const d = new Date(date);
      return d.toLocaleDateString();
    }

    return date.toString();
  }

  formatNumber(num) {
    const rounded = Math.round(num * Math.pow(10, this.numberPrecision)) / Math.pow(10, this.numberPrecision);
    return rounded.toString();
  }

  padString(str, width = null) {
    const w = width || this.columnWidth;
    
    if (str.length === w) {
      return str;
    }

    if (str.length > w) {
      return str.substring(0, w);
    }

    const padding = ' '.repeat(w - str.length);
    
    if (this.padDirection === 'left') {
      return padding + str;
    }
    
    return str + padding;
  }

  formatTable(rows) {
    if (!rows || rows.length === 0) {
      return '';
    }

    const columns = Object.keys(rows[0]);
    const widths = {};

    columns.forEach(col => {
      widths[col] = Math.max(
        col.length,
        ...rows.map(row => String(row[col]).length)
      );
    });

    let result = '';
    
    result += columns.map(col => this.padString(col, widths[col])).join(' | ') + '\n';
    result += '-'.repeat(columns.reduce((sum, col) => sum + widths[col] + 3, 0)) + '\n';

    rows.forEach(row => {
      result += columns.map(col => {
        const value = row[col];
        if (typeof value === 'number') {
          return this.padString(this.formatNumber(value), widths[col]);
        }
        return this.padString(String(value), widths[col]);
      }).join(' | ') + '\n';
    });

    return result;
  }

  formatList(items, separator = '\n') {
    if (typeof items === 'string') {
      return items;
    }

    if (Array.isArray(items)) {
      return items.map(item => {
        if (typeof item === 'object') {
          return JSON.stringify(item);
        }
        return String(item);
      }).join(separator);
    }

    return String(items);
  }

  capitalize(str) {
    if (!str || str.length === 0) {
      return str;
    }
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  truncate(str, maxLength) {
    if (str.length <= maxLength) {
      return str;
    }
    return str.substring(0, Math.max(1, maxLength - 3)) + '...';
  }
}

module.exports = Formatter;
