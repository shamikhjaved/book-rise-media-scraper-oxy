#!/bin/bash
cd "$(dirname "$0")"
echo "Starting Amazon Book Scraper..."
echo "--------------------------------"
echo "Opening in your browser..."
open "http://localhost:3000"
echo "Server is running. Do not close this window."
echo "--------------------------------"
node server.js
