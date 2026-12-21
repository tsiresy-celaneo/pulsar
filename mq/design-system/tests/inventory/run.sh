#!/usr/bin/env bash
# Inventaire : rend chaque écran × état × rôle (jobs.json) dans Chromium et relève composants, variantes, styles, débordements.
cd "$(dirname "$0")"; rm -f ../results/inventory/crawl-*.jsonl
for k in 0 1 2 3 4 5; do node crawl.js $k 6 & done; wait; echo "Inventaire terminé : $(cat ../results/inventory/crawl-*.jsonl | wc -l) rendus"
