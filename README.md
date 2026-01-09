# CLI Tool

A command-line tool for managing and querying text data.

## Installation

```bash
npm install
npm link
```

## Usage

### Basic Commands

```bash
# Add an item
cli-tool add "Hello World"

# List all items
cli-tool list

# List with options
cli-tool list --start 1 --count 5 --sort --reverse

# Search for items
cli-tool search --query "test"

# Load data from a file
cli-tool load --file data.txt

# Count items
cli-tool count

# Delete items
cli-tool delete --start 1 --count 2

# Filter items
cli-tool filter --query "pattern" --start 1 --count 10

# Clear all data
cli-tool clear
```

## Options

- `--start N` - Starting position
- `--offset N` - Offset position  
- `--count N` - Number of items to process
- `--query TEXT` - Search/filter query string
- `--file PATH` - File path for load command
- `--sort` - Sort results
- `--reverse` - Reverse results
- `-v, --verbose` - Show detailed output
- `--version` - Display version

## Examples

```bash
# Add items
cli-tool add "Item one"
cli-tool add "Item two"
cli-tool add "Item three"

# List first 2 items
cli-tool list --count 2

# Search for items containing "Item"
cli-tool search --query "Item"

# Delete items starting from position 1
cli-tool delete --start 1 --count 1

# Filter and sort
cli-tool filter --query "Item" --sort
```

## Running Tests

```bash
npm test
```
