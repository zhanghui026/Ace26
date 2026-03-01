#!/bin/bash
# Note creation functionality for quick-note CLI

# Source utilities
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/utils.sh"

# Create a new note
create_note() {
    local title="$1"
    local content="${2:-}"
    local tags="${3:-}"
    local target_dir="${4:-}"
    
    # Validate title
    if [[ -z "$title" ]]; then
        error "Title is required"
        return 1
    fi
    
    # Set default directory
    if [[ -z "$target_dir" ]]; then
        target_dir="$(get_default_dir)"
    fi
    
    # Validate directory
    if ! validate_directory "$target_dir"; then
        return 1
    fi
    
    # Generate filename
    local filename=$(generate_filename "$title")
    local workspace="$(get_workspace_root)"
    local filepath="$workspace/$target_dir/$filename"
    
    # Check if file already exists
    if [[ -f "$filepath" ]]; then
        # Append timestamp to make unique
        local timestamp=$(date +%H%M%S)
        filename="${filename%.md}-${timestamp}.md"
        filepath="$workspace/$target_dir/$filename"
    fi
    
    # Build tags array
    local tags_array=""
    if [[ -n "$tags" ]]; then
        # Convert space-separated tags to YAML array format
        tags_array=$(echo "$tags" | tr ' ' '\n' | sed 's/^/- /' | tr '\n' ',' | sed 's/,$//' | tr ',' '\n')
    fi
    
    # Create note content with YAML frontmatter
    local note_content="---
title: \"$title\""
    
    # Add tags if present
    if [[ -n "$tags_array" ]]; then
        note_content="$note_content
tags:
$tags_array"
    else
