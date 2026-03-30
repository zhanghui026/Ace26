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

# Count required sections
SECTIONS=("Philosophical Foundations" "Aesthetic Theory" "Cognitive Science" "AI and Automation" "Interdisciplinary Perspectives" "Contemporary Debates")
SECTION_COUNT=0
for section in "${SECTIONS[@]}"; do
    if grep -qi "$section" "$REPORT"; then
        ((SECTION_COUNT++))
    fi
done
COMPLETENESS=$((SECTION_COUNT * 100 / ${#SECTIONS[@]}))

# Estimate depth based on word count distribution
# More words per section = deeper coverage
WORDS_PER_SECTION=$((WORD_COUNT / ${#SECTIONS[@]}))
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
CITATION_COUNT=$(grep -oE '\([A-Z][a-z]+,?[[:space:]]*[0-9]{4}\)' "$REPORT" | wc -l | tr -d ' ')
# Also count bracketed citations
CITATION_COUNT2=$(grep -oE '\[[0-9]+\]' "$REPORT" | wc -l | tr -d ' ')
TOTAL_CITATIONS=$((CITATION_COUNT + CITATION_COUNT2))

echo "METRIC completeness_score=$COMPLETENESS"
echo "METRIC depth_score=$DEPTH_SCORE"
echo "METRIC citation_count=$TOTAL_CITATIONS"
echo "METRIC word_count=$WORD_COUNT"
