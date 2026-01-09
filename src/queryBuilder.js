class QueryBuilder {
  constructor() {
    this.filters = [];
    this.sortBy = null;
    this.limit = null;
    this.offset = 0;
    this.includeDeleted = false;
    this.caseSensitive = true;
  }

  where(field, operator, value) {
    this.filters.push({ field, operator, value });
    return this;
  }

  orWhere(field, operator, value) {
    this.filters.push({ field, operator, value, or: true });
    return this;
  }

  orderBy(field, direction = 'asc') {
    this.sortBy = { field, direction };
    return this;
  }

  limit(count) {
    this.limit = count === 0 ? null : count;
    return this;
  }

  skip(count) {
    this.offset = count;
    return this;
  }

  includeDeleted(flag = true) {
    this.includeDeleted = flag;
    return this;
  }

  execute(data) {
    let result = [...data];

    if (!this.includeDeleted) {
      result = result.filter(item => !item.deleted);
    }

    let orFilters = [];
    let andFilters = [];

    for (const filter of this.filters) {
      if (filter.or) {
        orFilters.push(filter);
      } else {
        andFilters.push(filter);
      }
    }

    for (const filter of andFilters) {
      result = result.filter(item => this.applyFilter(item, filter));
    }

    if (orFilters.length > 0) {
      const orResult = [];
      for (const item of data) {
        if (orFilters.some(filter => this.applyFilter(item, filter))) {
          orResult.push(item);
        }
      }
      result = [...new Set([...result, ...orResult])];
    }

    if (this.sortBy) {
      result.sort((a, b) => {
        const aVal = a[this.sortBy.field];
        const bVal = b[this.sortBy.field];

        let comparison = 0;
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          comparison = aVal - bVal;
        } else {
          const aStr = this.caseSensitive ? String(aVal) : String(aVal).toLowerCase();
          const bStr = this.caseSensitive ? String(bVal) : String(bVal).toLowerCase();
          comparison = aStr.localeCompare(bStr);
        }

        return this.sortBy.direction === 'desc' ? -comparison : comparison;
      });
    }

    if (this.offset > 0) {
      result = result.slice(this.offset);
    }

    if (this.limit !== null) {
      result = result.slice(0, this.limit);
    }

    return result;
  }

  applyFilter(item, filter) {
    const itemValue = item[filter.field];
    const filterValue = filter.value;

    switch (filter.operator) {
      case '=':
      case '==':
        return itemValue == filterValue;
      case '===':
        return itemValue === filterValue;
      case '!=':
      case '<>':
        return itemValue != filterValue;
      case '!==':
        return itemValue !== filterValue;
      case '>':
        return itemValue > filterValue;
      case '>=':
        return itemValue >= filterValue;
      case '<':
        return itemValue < filterValue;
      case '<=':
        return itemValue <= filterValue;
      case 'in':
        return Array.isArray(filterValue) && filterValue.includes(itemValue);
      case 'contains':
        return String(itemValue).includes(String(filterValue));
      case 'startsWith':
        return String(itemValue).startsWith(String(filterValue));
      case 'endsWith':
        return String(itemValue).endsWith(String(filterValue));
      default:
        return true;
    }
  }

  reset() {
    this.filters = [];
    this.sortBy = null;
    this.limit = null;
    this.offset = 0;
    this.includeDeleted = false;
    return this;
  }
}

module.exports = QueryBuilder;
