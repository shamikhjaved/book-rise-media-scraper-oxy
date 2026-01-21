#!/bin/bash
cd "$(dirname "$0")"

# 1. Kill any existing server on port 3000 (Cleans up old sessions)
lsof -ti:3000 | xargs kill -9 2>/dev/null

echo "Starting Amazon Book Scraper..."
echo "--------------------------------"
echo "Opening in your browser..."
open "http://localhost:3000"
echo "Server is running. Do not close this window."
echo "--------------------------------"
node server.js
