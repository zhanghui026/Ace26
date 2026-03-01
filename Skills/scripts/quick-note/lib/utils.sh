#!/bin/bash
# Utility functions for quick-note CLI

# Get the workspace root directory
get_workspace_root() {
    echo "$HOME/2026"
}

# Get config file path
get_config_file() {
    echo "$(get_workspace_root)/.quick-note-config"
}

# Read config value
get_config() {
    local key="$1"
    local config_file="$(get_config_file)"
    
    if [[ -f "$config_file" ]]; then
        grep "^$key=" "$config_file" | cut -d'=' -f2- | tr -d '"'
    fi
}

# Get default directory for notes
get_default_dir() {
    local dir="$(get_config "default_dir")"
    echo "${dir:-Inbox}"
}

# Slugify a string for filename
slugify() {
    local text="$1"
    # Convert to lowercase, replace spaces with hyphens, remove special chars
    echo "$text" | tr '[:upper:]' '[:lower:]' | \
        tr ' ' '-' | \
        tr -cd '[:alnum:]-' | \
        sed 's/-\+/-/g; s/^-//; s/-$//'
}

# Generate filename from title
generate_filename() {
    local title="$1"
    local date_str=$(date +%Y-%m-%d)
    local slug=$(slugify "$title")
    echo "${date_str}-${slug}.md"
}

# Get current timestamp in ISO 8601 format
get_timestamp() {
    date +%Y-%m-%dT%H:%M:%S
}

# Get current date
get_date() {
    date +%Y-%m-%d
}

# Validate directory name
validate_directory() {
    local dir="$1"
    local workspace="$(get_workspace_root)"
    
    if [[ ! -d "$workspace/$dir" ]]; then
        echo "Error: Directory '$dir' does not exist in workspace" >&2
        return 1
    fi
    return 0
}

# Print error message
error() {
    echo "Error: $1" >&2
}

# Print success message
success() {
    echo "✓ $1"
}

# Print info message
info() {
    echo "ℹ $1"
}

# Show help message
show_help() {
    cat << 'EOF'
quick-note - Quick note-taking CLI for Obsidian

USAGE:
    quick-note [OPTIONS] <title>
    quick-note <command> [OPTIONS]

COMMANDS:
    create              Create a new note (default)
    search              Search notes by tag or content
    list                List recent notes
    help                Show this help message

OPTIONS:
    -c, --content       Note content
    -t, --tag           Add tag (can be used multiple times)
    -d, --dir           Target directory (default: Inbox)
    --search            Search term or tag:prefix
    -l, --limit         Limit results for list/search (default: 10)
    -h, --help          Show help

EXAMPLES:
    quick-note "My Idea"
    quick-note "Meeting Notes" -t work -t meeting
    quick-note "Todo" -c "Buy milk" -t inbox
    quick-note search tag:inbox
    quick-note list -l 5

CONFIG:
    Config file: ~/.quick-note-config
    default_dir=Inbox
EOF
}
