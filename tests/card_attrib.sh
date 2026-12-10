#!/bin/bash
cd /home/claude/armada
run(){ c=$1; out=$(ONECARD=$c ORAALL=1 timeout 300 node tests/audit_sp.js 16 321 easy medium 2>&1 | tr '\r' '\n' | grep -E "ataque/fichas|^ ORA-|EXC1" | sed 's/Oráculo.*//' | tr '\n' ' '); echo "$c $out"; }
export -f run
split -n l/2 /tmp/cards.txt /tmp/cards_part_
for f in /tmp/cards_part_aa /tmp/cards_part_ab; do (while read c; do run $c; done < $f > $f.out) & done
wait
