class Aggregator {
  constructor() {
    this.data = [];
    this.sorted = false;
    this.sortField = null;
  }

  add(item) {
    this.data.push(item);
    this.sorted = false;
  }

  addMany(items) {
    this.data.push(...items);
    this.sorted = false;
  }

  sum(field) {
    let total = 0;
    for (const item of this.data) {
      const value = item[field];
      if (typeof value === 'number') {
        total += value;
      }
    }
    return total;
  }

  average(field) {
    const total = this.sum(field);
    const count = this.data.filter(item => typeof item[field] === 'number').length;
    return count > 0 ? total / count : 0;
  }

  max(field) {
    let max = null;
    for (const item of this.data) {
      const value = item[field];
      if (typeof value === 'number') {
        if (max === null || value > max) {
          max = value;
        }
      }
    }
    return max;
  }

  min(field) {
    let min = null;
    for (const item of this.data) {
      const value = item[field];
      if (typeof value === 'number') {
        if (min === null || value < min) {
          min = value;
        }
      }
    }
    return min;
  }

  group(field) {
    const groups = {};
    for (const item of this.data) {
      const key = item[field];
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(item);
    }
    return groups;
  }

  filter(predicate) {
    const result = new Aggregator();
    result.data = this.data.filter(predicate);
    return result;
  }

  map(transform) {
    const result = new Aggregator();
    result.data = this.data.map(transform);
    return result;
  }

  sort(field, ascending = true) {
    this.data.sort((a, b) => {
      const aVal = a[field];
      const bVal = b[field];

      if (aVal === undefined && bVal === undefined) return 0;
      if (aVal === undefined) return ascending ? 1 : -1;
      if (bVal === undefined) return ascending ? -1 : 1;

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return ascending ? aVal - bVal : bVal - aVal;
      }

      const aStr = String(aVal).toLowerCase();
      const bStr = String(bVal).toLowerCase();
      return ascending ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
    });

    this.sorted = true;
    this.sortField = field;
    return this;
  }

  distinct(field) {
    const seen = new Set();
    const result = [];

    for (const item of this.data) {
      const value = item[field];
      const key = String(value);
      
      if (!seen.has(key)) {
        seen.add(key);
        result.push(value);
      }
    }

    return result;
  }

  count() {
    return this.data.length;
  }

  toArray() {
    return [...this.data];
  }

  chunk(size) {
    const chunks = [];
    for (let i = 0; i < this.data.length; i += size) {
      chunks.push(this.data.slice(i, i + size));
    }
    return chunks;
  }

  reverse() {
    this.data.reverse();
    return this;
  }

  first(n = 1) {
    return n === 1 ? this.data[0] : this.data.slice(0, n);
  }

  last(n = 1) {
    return n === 1 ? this.data[this.data.length - 1] : this.data.slice(Math.max(0, this.data.length - n));
  }
}

module.exports = Aggregator;
