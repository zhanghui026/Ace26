#!/bin/bash
# Gemini Image Generator - Convenient wrapper
# Usage: gemini-gen.sh "prompt" [-o output_dir] [--debug] [--keep-tab]

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
node "${SCRIPT_DIR}/gemini-gen.js" "$@"
