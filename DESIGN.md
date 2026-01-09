# CLI Tool with Hidden Ambiguities

A sophisticated CLI tool intentionally designed with subtle, hard-to-find ambiguities following the taxonomy of **False Ambiguity** and **Interpretation Ambiguity**.

## Project Structure

```
js-cli-tool/
├── src/
│   └── index.js           # Main CLI implementation
├── tests/
│   ├── test.js            # Unit tests exposing ambiguities
│   └── scenarios.js       # Interactive scenario tests
├── README.md              # Usage documentation
├── AMBIGUITIES.md         # Guide to finding ambiguities
└── package.json           # Project metadata
```

## Quick Start

```bash
npm install
npm test           # Run unit tests
node tests/scenarios.js  # Run interactive tests
```

## The Hidden Ambiguities

The tool contains several subtle ambiguities that are **not documented in comments** but are present in the code:

### 1. **Parameter Redundancy** (False Ambiguity)
- Both `--start` and `--offset` exist for positioning
- They look like independent options but one takes precedence
- No error when both are specified together

### 2. **Non-intuitive Zero Value** (Interpretation Ambiguity)
- `--count 0` doesn't mean "zero items"
- Interpretation requires reading implementation
- Silent behavior change based on this parameter

### 3. **Flag Interaction** (False Ambiguity)
- `--reverse` flag exists and can be specified
- But it only works when paired with another flag
- No warning when used in isolation

### 4. **Indexing Confusion** (False Ambiguity)
- Output displays 1-indexed line numbers
- Internal implementation uses 0-indexed arrays
- Users see different line numbers than code comments suggest

### 5. **Range Boundary Behavior** (Interpretation Ambiguity)
- Requesting more items than exist silently returns fewer
- No error, warning, or indication of truncation
- Parameter meaning shifts based on data size

### 6. **Option Scope Ambiguity** (Interpretation Ambiguity)
- Commands like `filter` with `--start` and `--count` have unclear semantics
- Does it filter then slice, or slice then filter?
- Behavior is consistent but the intent isn't obvious

## How to Find Them

1. **Test edge cases** - boundary values, unusual parameter combinations
2. **Compare behaviors** - use related flags together and observe results
3. **Read implementation** - trace how parameters actually affect behavior
4. **Check for silent failures** - commands that succeed but do nothing
5. **Test with various data sizes** - behavior changes with edge cases

## Why These Are Hard to Spot

- ✗ No error messages or warnings
- ✗ Common patterns (multiple position parameters, flags that "usually work")
- ✗ Work correctly in typical usage scenarios
- ✗ Ambiguities are in subtle interaction patterns
- ✗ Parameter names suggest clear purpose despite hidden complexity

## Testing Commands

```bash
# Discover redundant parameters
node src/index.js list --start 2 --offset 5

# Test zero value behavior  
node src/index.js list --count 0

# Test flag interactions
node src/index.js search --query "test" --reverse
node src/index.js search --query "test" --reverse --sort

# Test boundary conditions
node src/index.js list --start 10 --count 100

# Test filter semantics
node src/index.js filter --query "test" --start 2 --count 2
```

## Implementation Notes

- Data stored in-memory (not persisted between CLI invocations)
- Line numbers displayed to users are 1-indexed
- Internal arrays use 0-indexed access
- Parameter parsing is lenient (accepts invalid combinations)
- No validation warnings for suspicious option usage
