#!/bin/bash

# Testovací skript pro vložení reportu přes lokální API endpoint
# URL je nastaveno na http://localhost:3000 (standardní Next.js dev port)

URL="http://localhost:3000/api/reports"
BOX_ID="33f5c170-f484-4f3e-be23-7f229890deba"
TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

echo "Zadejte hodnoty pro report:"

read -p "Tlačítko 1: " B1
read -p "Tlačítko 2: " B2
read -p "Tlačítko 3: " B3
read -p "Tlačítko 4: " B4

FCOUNT=$((B1 + B2 + B3 + B4))

echo "-------------------------"
echo "Posílám data na $URL"
echo "Box: $BOX_ID"
echo "Hodnoty: $B1, $B2, $B3, $B4 (fcount: $FCOUNT)"

curl -X POST "$URL" \
  -H "Content-Type: application/json" \
  -d '{
    "box_id": "'"$BOX_ID"'",
    "timestamp": "'"$TIMESTAMP"'",
    "button1": '"$B1"',
    "button2": '"$B2"',
    "button3": '"$B3"',
    "button4": '"$B4"',
    "fcount": '"$FCOUNT"'
  }'

echo -e "\nOdesláno."
