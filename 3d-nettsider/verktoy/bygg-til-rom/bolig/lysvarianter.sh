#!/usr/bin/env bash
# Lager morgen (M), dag (D), kveld (E) og skygge (N) av hvert stillbilde. Kjør fra _arbeid. 16 bilder = 16 credits.
set -e; V=$(cd "$(dirname "$0")/.." && pwd); mkdir -p sol
for r in hus stue sove veranda; do for t in M D E N; do
  node "$V/ai/bilde.mjs" image "$V/prompter/3-lys/$r-$t.txt" sol/$r-$t 1 P-$r.png & sleep 2
done; wait; done
