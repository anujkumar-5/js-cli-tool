function normalizeQuery(query, caseSensitive = true) {
  if (!caseSensitive) {
    return query.toLowerCase();
  }
  return query;
}

function compareStrings(str1, str2, caseSensitive = true) {
  const s1 = caseSensitive ? str1 : str1.toLowerCase();
  const s2 = caseSensitive ? str2 : str2.toLowerCase();
  return s1.localeCompare(s2);
}

function truncateString(str, maxLength) {
  if (!str || maxLength <= 0) {
    return '';
  }
  return str.length > maxLength ? str.substring(0, maxLength) + '...' : str;
}

function parseLineRange(startLine, count, totalLines) {
  const start = Math.max(1, startLine || 1);
  const end = count === 0 ? totalLines : Math.min(start + count - 1, totalLines);
  
  if (start > totalLines) {
    return { start, end, valid: false };
  }
  
  return { start, end, valid: true };
}

function formatOutput(items, format = 'text') {
  if (format === 'json') {
    return JSON.stringify(items, null, 2);
  }
  
  if (format === 'csv') {
    return items.map(item => 
      typeof item === 'string' ? item : JSON.stringify(item)
    ).join('\n');
  }
  
  return items.join('\n');
}

function validateInput(input, type) {
  if (type === 'number') {
    const num = parseInt(input, 10);
    return !isNaN(num) ? num : null;
  }
  
  if (type === 'string') {
    return typeof input === 'string' && input.length > 0 ? input : null;
  }
  
  if (type === 'boolean') {
    return input === true || input === 'true';
  }
  
  return null;
}

function applyFilter(items, query, caseSensitive = true) {
  const normalizedQuery = normalizeQuery(query, caseSensitive);
  
  return items.filter(item => {
    const normalizedItem = normalizeQuery(item, caseSensitive);
    return normalizedItem.includes(normalizedQuery);
  });
}

function applySort(items, reverse = false, caseSensitive = true) {
  const sorted = [...items].sort((a, b) => 
    compareStrings(a, b, caseSensitive)
  );
  
  return reverse ? sorted.reverse() : sorted;
}

module.exports = {
  normalizeQuery,
  compareStrings,
  truncateString,
  parseLineRange,
  formatOutput,
  validateInput,
  applyFilter,
  applySort
};
