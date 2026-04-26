#!/bin/bash
# Google AI Studio Image Generator - Convenient wrapper
# Usage: aistudio-gen.sh "prompt" [-o output_dir] [--debug] [--keep-tab]

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
node "${SCRIPT_DIR}/aistudio-gen.js" "$@"
