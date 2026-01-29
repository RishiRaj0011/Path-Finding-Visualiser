#!/bin/bash

echo "Starting Path Finding Visualizer..."
echo

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Node.js not found. Please install Node.js from https://nodejs.org/"
    echo
    echo "Alternative: Use Python to run the server"
    echo "python3 -m http.server 3000"
    exit 1
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Start the server
echo "Starting server on http://localhost:3000"
npm start