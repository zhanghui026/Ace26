#!/bin/bash
set -euo pipefail

REPORT="human-judgment-ai-report.md"

if [[ ! -f "$REPORT" ]]; then
    echo "METRIC completeness_score=0"
    echo "METRIC depth_score=0"
    echo "METRIC citation_count=0"
    echo "METRIC word_count=0"
    exit 0
fi

WORD_COUNT=$(wc -w < "$REPORT" | tr -d ' ')

# Count required sections (using flexible matching)
SECTION_COUNT=0

# Check for Philosophical Foundations
if grep -qi "Philosophical Foundations" "$REPORT"; then SECTION_COUNT=$((SECTION_COUNT + 1)); fi
# Check for Aesthetic Theory  
if grep -qi "Aesthetic Theory" "$REPORT"; then SECTION_COUNT=$((SECTION_COUNT + 1)); fi
# Check for Cognitive Science
if grep -qi "Cognitive Science" "$REPORT"; then SECTION_COUNT=$((SECTION_COUNT + 1)); fi
# Check for AI and Automation (with variations)
if grep -qiE "AI [&a]nd? Automation|AI & Automation" "$REPORT"; then SECTION_COUNT=$((SECTION_COUNT + 1)); fi
# Check for Interdisciplinary Perspectives
if grep -qi "Interdisciplinary Perspectives" "$REPORT"; then SECTION_COUNT=$((SECTION_COUNT + 1)); fi
# Check for Contemporary Debates
if grep -qi "Contemporary Debates" "$REPORT"; then SECTION_COUNT=$((SECTION_COUNT + 1)); fi

# Total sections to check
TOTAL_SECTIONS=6
COMPLETENESS=$((SECTION_COUNT * 100 / TOTAL_SECTIONS))

# Estimate depth based on word count distribution
# More words per section = deeper coverage
WORDS_PER_SECTION=$((WORD_COUNT / TOTAL_SECTIONS))
if [[ $WORDS_PER_SECTION -ge 500 ]]; then
    DEPTH_SCORE=100
elif [[ $WORDS_PER_SECTION -ge 300 ]]; then
    DEPTH_SCORE=80
elif [[ $WORDS_PER_SECTION -ge 200 ]]; then
    DEPTH_SCORE=60
elif [[ $WORDS_PER_SECTION -ge 100 ]]; then
    DEPTH_SCORE=40
else
    DEPTH_SCORE=20
fi

# Count citations (looking for parenthetical citations and reference patterns)
CITATION_COUNT=$(grep -oE '\([A-Z][a-z]+,?[[:space:]]*[0-9]{4}\)' "$REPORT" 2>/dev/null | wc -l | tr -d ' ') || CITATION_COUNT=0
# Also count bracketed citations
CITATION_COUNT2=$(grep -oE '\[[0-9]+\]' "$REPORT" 2>/dev/null | wc -l | tr -d ' ') || CITATION_COUNT2=0
TOTAL_CITATIONS=$((CITATION_COUNT + CITATION_COUNT2))

echo "METRIC completeness_score=$COMPLETENESS"
echo "METRIC depth_score=$DEPTH_SCORE"
echo "METRIC citation_count=$TOTAL_CITATIONS"
echo "METRIC word_count=$WORD_COUNT"
