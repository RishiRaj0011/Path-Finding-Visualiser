# Path Finding Visualizer - Setup Instructions

## Quick Start

### Option 1: Using Node.js (Recommended)
1. Install Node.js from https://nodejs.org/
2. Open terminal in project directory
3. Run: `npm install`
4. Run: `npm start`
5. Browser will open automatically at http://localhost:3000

### Option 2: Using Python (Alternative)
```bash
# Python 3
python -m http.server 3000

# Python 2
python -m SimpleHTTPServer 3000
```
Then open http://localhost:3000 in your browser

### Option 3: Direct Browser Access
Simply open `index.html` directly in your web browser (some features may be limited)

## Usage
- Click on grid cells to set start/end points and walls
- Select algorithm from dropdown
- Click "Run" to visualize the pathfinding
- Use "Clear" to reset the grid

## Algorithms Included
- Breadth First Search (BFS)
- Depth First Search (DFS) 
- Dijkstra's Algorithm
- A* Search Algorithm