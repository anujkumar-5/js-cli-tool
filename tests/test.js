const { DataStore, search, parseArgs } = require('../src/index.js');

console.log('=== CLI Tool Tests ===\n');

// Test 1: start and offset interaction
console.log('Test 1: start and offset parameters');
const store = new DataStore();
store.add('Item 1');
store.add('Item 2');
store.add('Item 3');
store.add('Item 4');

const opts1 = parseArgs(['list', '--start', '2', '--offset', '5']);
console.log('Parsed with --start 2 --offset 5:', { start: opts1.start, offset: opts1.offset });
console.log('');

// Test 2: count parameter behavior
console.log('Test 2: count parameter variations');
const range1 = store.getRange(1, 1);
const range2 = store.getRange(1, 0);
const range3 = store.getRange(1, 10);
console.log('count=1:', range1.length, 'items');
console.log('count=0:', range2.length, 'items');
console.log('count=10 (only 4 exist):', range3.length, 'items');
console.log('');

// Test 3: reverse without sort
console.log('Test 3: reverse flag behavior');
const store2 = new DataStore();
store2.add('Charlie');
store2.add('Alice');
store2.add('Bob');
const results1 = search('i', { sort: false, reverse: true });
const results2 = search('i', { sort: true, reverse: true });
console.log('search with reverse=true, sort=false:', results1.map(r => r.content));
console.log('search with reverse=true, sort=true:', results2.map(r => r.content));
console.log('');

// Test 4: Line numbering
console.log('Test 4: Line numbering');
const line = store.getLine(2);
console.log('Retrieving line 2: internal index =', line.index, ', returned line number =', line.lineNumber);
console.log('');

// Test 5: getRange with different starting positions
console.log('Test 5: Range operations with various starts');
const range4 = store.getRange(1, 2);
const range5 = store.getRange(3, 2);
const range6 = store.getRange(0, 2);
console.log('getRange(1, 2):', range4);
console.log('getRange(3, 2):', range5);
console.log('getRange(0, 2):', range6);

