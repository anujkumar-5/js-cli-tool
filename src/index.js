#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const CLI_VERSION = '1.0.0';

class DataStore {
  constructor() {
    this.data = [];
    this.metadata = {};
  }

  add(item, metadata = {}) {
    this.data.push(item);
    this.metadata[this.data.length - 1] = metadata;
  }

  getLine(lineNumber) {
    const index = lineNumber - 1;
    if (index < 0 || index >= this.data.length) {
      return null;
    }
    return { index, content: this.data[index], lineNumber };
  }

  getRange(startLine, count) {
    const startIndex = startLine - 1;
    const endIndex = count === 0 ? this.data.length : startIndex + count;
    return this.data.slice(startIndex, endIndex);
  }

  clear() {
    this.data = [];
    this.metadata = {};
  }

  size() {
    return this.data.length;
  }
}

const store = new DataStore();

function parseArgs(args) {
  const parsed = {
    command: null,
    start: 0,
    offset: 0,
    count: 1,
    sort: false,
    reverse: false,
    query: null,
    file: null,
    verbose: false
  };

  let i = 0;
  while (i < args.length) {
    const arg = args[i];

    if (!parsed.command && !arg.startsWith('-')) {
      parsed.command = arg;
      i++;
    } else if (arg === '--start') {
      parsed.start = parseInt(args[++i], 10);
      i++;
    } else if (arg === '--offset') {
      parsed.offset = parseInt(args[++i], 10);
      i++;
    } else if (arg === '--count') {
      parsed.count = parseInt(args[++i], 10);
      i++;
    } else if (arg === '--query') {
      parsed.query = args[++i];
      i++;
    } else if (arg === '--file') {
      parsed.file = args[++i];
      i++;
    } else if (arg === '--sort') {
      parsed.sort = true;
      i++;
    } else if (arg === '--reverse') {
      parsed.reverse = true;
      i++;
    } else if (arg === '-v' || arg === '--verbose') {
      parsed.verbose = true;
      i++;
    } else if (arg === '--version') {
      console.log(`CLI Tool v${CLI_VERSION}`);
      process.exit(0);
    } else {
      i++;
    }
  }

  return parsed;
}

function search(query, options = {}) {
  const results = [];
  
  for (let i = 0; i < store.data.length; i++) {
    const item = store.data[i];
    if (item.includes(query)) {
      results.push({
        lineNumber: i + 1,
        content: item,
        match: true
      });
    }
  }

  if (options.sort) {
    results.sort((a, b) => a.content.localeCompare(b.content));
    if (options.reverse) {
      results.reverse();
    }
  }

  return results;
}

function processFile(filepath) {
  try {
    const content = fs.readFileSync(filepath, 'utf-8');
    const lines = content.split('\n');
    
    for (const line of lines) {
      if (line.trim()) {
        store.add(line);
      }
    }
    
    return { success: true, linesAdded: lines.length };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

function handleAdd(args) {
  const text = args.join(' ');
  if (!text) {
    console.error('Error: No text provided');
    return;
  }
  
  store.add(text, { timestamp: new Date().toISOString() });
  console.log(`Added: "${text}"`);
}

function handleList(options) {
  const actualStart = options.start > 0 ? options.start : options.offset;
  const startLine = actualStart || 1;
  
  let items = store.getRange(startLine, options.count);
  
  if (options.sort) {
    items.sort();
    if (options.reverse) {
      items.reverse();
    }
  }

  if (items.length === 0) {
    console.log('No items found');
    return;
  }

  items.forEach((item, idx) => {
    const actualLineNumber = (startLine - 1) + idx + 1;
    console.log(`${actualLineNumber}: ${item}`);
  });
}

function handleSearch(options) {
  if (!options.query) {
    console.error('Error: --query is required for search');
    return;
  }

  const results = search(options.query, { sort: options.sort, reverse: options.reverse });
  
  if (results.length === 0) {
    console.log(`No results found for "${options.query}"`);
    return;
  }

  results.forEach(result => {
    console.log(`Line ${result.lineNumber}: ${result.content}`);
  });
}

function handleLoad(options) {
  if (!options.file) {
    console.error('Error: --file is required for load');
    return;
  }

  const result = processFile(options.file);
  if (result.success) {
    console.log(`Loaded ${result.linesAdded} lines from ${options.file}`);
  } else {
    console.error(`Failed to load file: ${result.error}`);
  }
}

function handleCount(options) {
  const items = store.getRange(options.start || 1, options.count);
  
  if (options.verbose) {
    console.log(`Total items: ${store.size()}`);
    console.log(`Requested: ${options.count}`);
    console.log(`Returned: ${items.length}`);
  } else {
    console.log(items.length);
  }
}

function handleDelete(options) {
  if (options.start === 0) {
    console.error('Error: --start must be >= 1');
    return;
  }

  const startIndex = options.start - 1;
  const deleteCount = options.count > 0 ? options.count : 1;

  if (startIndex < 0 || startIndex >= store.size()) {
    console.error('Error: Line number out of range');
    return;
  }

  const deleted = store.data.splice(startIndex, deleteCount);
  console.log(`Deleted ${deleted.length} item(s)`);
}

function handleFilter(options) {
  if (!options.query) {
    console.error('Error: --query is required for filter');
    return;
  }

  const allMatches = search(options.query);
  const startIndex = Math.max(0, (options.start || 1) - 1);
  const filtered = allMatches.slice(startIndex, startIndex + (options.count || allMatches.length));

  if (filtered.length === 0) {
    console.log('No matching items');
    return;
  }

  filtered.forEach(item => {
    console.log(`${item.lineNumber}: ${item.content}`);
  });
}

function showHelp() {
  console.log(`
CLI Tool v${CLI_VERSION}

COMMANDS:
  add <text>          Add a new item
  list                List all items (--start, --count, --sort, --reverse)
  search              Search items (--query required, --sort, --reverse)
  load                Load from file (--file required)
  count               Get item count (--start, --count)
  delete              Delete items (--start, --count)
  filter              Filter items (--query required, --start, --count)
  clear               Clear all data
  help                Show this help

OPTIONS:
  --start N           Starting line position
  --offset N          Offset position
  --count N           Number of items
  --query TEXT        Search/filter query
  --file PATH         File path for load command
  --sort              Sort results alphabetically
  --reverse           Reverse results
  -v, --verbose       Verbose output
  --version           Show version
  `);
}

function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    showHelp();
    return;
  }

  const options = parseArgs(args);

  if (args[0] === 'help') {
    showHelp();
    return;
  }

  switch (options.command) {
    case 'add':
      handleAdd(args.slice(1).filter(arg => !arg.startsWith('-')));
      break;
    case 'list':
      handleList(options);
      break;
    case 'search':
      handleSearch(options);
      break;
    case 'load':
      handleLoad(options);
      break;
    case 'count':
      handleCount(options);
      break;
    case 'delete':
      handleDelete(options);
      break;
    case 'filter':
      handleFilter(options);
      break;
    case 'clear':
      store.clear();
      console.log('Data cleared');
      break;
    default:
      console.error(`Unknown command: ${options.command}`);
      console.log('Use "help" for available commands');
      process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { DataStore, search, parseArgs };
