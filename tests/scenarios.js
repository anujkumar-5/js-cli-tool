#!/usr/bin/env node

/**
 * Interactive test scenarios for discovering ambiguities
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const cliPath = path.join(__dirname, '..', 'src', 'index.js');

function runCommand(args) {
  return new Promise((resolve) => {
    const proc = spawn('node', [cliPath, ...args]);
    let output = '';
    let error = '';

    proc.stdout.on('data', (data) => {
      output += data.toString();
    });

    proc.stderr.on('data', (data) => {
      error += data.toString();
    });

    proc.on('close', () => {
      resolve({ output, error });
    });
  });
}

async function runScenarios() {
  console.log('=== Interactive CLI Ambiguity Scenarios ===\n');

  // Scenario 1: Using both --start and --offset
  console.log('Scenario 1: Using --start with --offset');
  console.log('Command: list --start 2 --offset 3');
  let result = await runCommand(['add', 'First']);
  result = await runCommand(['add', 'Second']);
  result = await runCommand(['add', 'Third']);
  result = await runCommand(['add', 'Fourth']);
  result = await runCommand(['list', '--start', '2', '--offset', '3']);
  console.log(result.output);

  // Clear for next scenario
  await runCommand(['clear']);

  // Scenario 2: count=0 behavior
  console.log('Scenario 2: Using count=0');
  console.log('Command: add items, then list --count 0');
  await runCommand(['add', 'A']);
  await runCommand(['add', 'B']);
  await runCommand(['add', 'C']);
  result = await runCommand(['list', '--count', '0']);
  console.log('Expected: "no items" (count=0 means empty)');
  console.log('Actual output:');
  console.log(result.output);

  await runCommand(['clear']);

  // Scenario 3: reverse without sort
  console.log('Scenario 3: Using --reverse without --sort');
  console.log('Command: search --query "A" --reverse (no --sort)');
  await runCommand(['add', 'Apple']);
  await runCommand(['add', 'Apricot']);
  await runCommand(['add', 'Avocado']);
  result = await runCommand(['search', '--query', 'A', '--reverse']);
  console.log('Results (should be unchanged since --reverse without --sort):');
  console.log(result.output);

  // Scenario 4: Comparing with sort enabled
  console.log('Scenario 4: Same search with --sort --reverse');
  result = await runCommand(['search', '--query', 'A', '--sort', '--reverse']);
  console.log('Results (reverse sorted):');
  console.log(result.output);

  await runCommand(['clear']);

  // Scenario 5: Line numbering
  console.log('Scenario 5: Line numbering in results');
  console.log('Commands: add "Line One", add "Line Two", search for "Line"');
  await runCommand(['add', 'Line One']);
  await runCommand(['add', 'Line Two']);
  result = await runCommand(['search', '--query', 'Line']);
  console.log('Search results (note the line numbers):');
  console.log(result.output);

  await runCommand(['clear']);

  // Scenario 6: filter with --start and --count
  console.log('Scenario 6: Filter behavior with --start and --count');
  await runCommand(['add', 'Test Item 1']);
  await runCommand(['add', 'Test Item 2']);
  await runCommand(['add', 'Other Item']);
  await runCommand(['add', 'Test Item 3']);
  await runCommand(['add', 'Test Item 4']);
  result = await runCommand(['filter', '--query', 'Test', '--start', '2', '--count', '2']);
  console.log('Filter --query "Test" --start 2 --count 2');
  console.log('Does it: A) Filter Test items THEN show positions 2-3?');
  console.log('         B) Show positions 2-3 of filtered results?');
  console.log(result.output);
}

runScenarios().catch(console.error);
