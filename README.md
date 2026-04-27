# Path Finder Visualizer

> An interactive web app that visually teaches how graph algorithms find the shortest path — step by step, cell by cell.

---

## 🚀 Live Demo

Coming Soon

---

## 📌 Overview

Understanding pathfinding algorithms from textbooks is hard. This project makes it visual and interactive — you draw walls, place a start and end point, and watch algorithms like Dijkstra, A*, BFS, and DFS explore the grid in real time.

Built entirely with vanilla JavaScript, HTML, and CSS3 — no frameworks, no libraries (except GSAP for animations). The goal was to deeply understand DSA by implementing every algorithm from scratch.

---

## ✨ Features

- 🔲 **Interactive Grid** — Dynamically sized grid (up to 50×50 = 2,500 cells) that adapts to your screen size
- 🖱️ **Draw Walls by Dragging** — Click and drag to paint walls; touch support included for mobile
- 🟢 **Set Start & End Points** — Click to place source (green) and target (red) anywhere on the grid
- ▶️ **4 Pathfinding Algorithms** — BFS, DFS, Dijkstra's, and A* — all implemented from scratch
- 🌀 **Step-by-step Animation** — Watch visited cells animate in real time with color transitions
- 🏆 **Shortest Path Highlight** — After traversal, the optimal path is traced back and highlighted in gold
- 🌀 **Recursive Division Maze Generator** — Auto-generates complex mazes using recursive wall partitioning
- ⚡ **Adjustable Animation Speed** — 5 speed levels from Very Fast (5ms) to Very Slow (100ms)
- 📊 **Algorithm Comparison Tool** — Runs all 4 algorithms on the same grid and shows a side-by-side table of execution time, cells visited, and path length
- 🗺️ **Graph Mode** — Separate canvas-based mode to build custom weighted graphs with nodes and edges
  - Add nodes by clicking on canvas
  - Draw straight edges or freehand curved roads between nodes
  - Auto-calculate edge weights based on pixel distance
  - Run Dijkstra, BFS, DFS, or A* on the custom graph
  - Animated path overlay with direction arrows
- ℹ️ **Algorithm Info Modal** — Built-in explanation of each algorithm with time/space complexity
- ⌨️ **Keyboard Shortcuts** — `W` Wall, `S` Start, `E` End, `R` Run, `X` Clear, `Esc` Close modal
- 📱 **Responsive Design** — Works on mobile and tablet with touch drag support

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| Frontend UI | HTML5, CSS3 |
| Logic & Algorithms | Vanilla JavaScript (ES6+) |
| Animations | CSS Keyframes + GSAP 3.3.1 |
| Graph Rendering | DOM manipulation + SVG (inline) |
| No build tools | Runs directly in browser — no npm, no bundler |

---

## 📸 Screenshots

> <img width="960" height="440" alt="Screenshot 2026-04-27 132636" src="https://github.com/user-attachments/assets/a41eabe1-7277-4f36-9164-8b464b402e81" />
<img width="959" height="439" alt="Screenshot 2026-04-27 132459" src="https://github.com/user-attachments/assets/baa088bf-8107-43c7-ad9a-a92d89c5719f" />
<img width="960" height="441" alt="Screenshot 2026-04-27 132622" src="https://github.com/user-attachments/assets/2063fd33-4e61-4dc8-a5e4-c5c0ec4fcdc4" />




---

## ⚙️ How to Run Locally

No installation needed. This is a pure HTML/CSS/JS project.

**Step 1 — Clone the repository**
```bash
git clone https://github.com/your-username/path-finding-visualizer.git
cd path-finding-visualizer
```

**Step 2 — Open in browser**

Option A — Direct open:
```bash
# Just double-click index.html
# OR open it in your browser directly
```

Option B — Using a local server (recommended to avoid CORS issues):
```bash
# If you have Python installed
python -m http.server 8000

# Then open in browser
http://localhost:8000
```

**Step 3 — Use the app**
1. The grid loads automatically on page open
2. Select a tool (Wall / Start / End) from the top bar
3. Click or drag on the grid to draw
4. Select an algorithm from the dropdown
5. Click **Run Algorithm**
6. Watch the visualization — visited cells turn purple, shortest path turns gold

**For Graph Mode:**
- Click **→ Graph Mode** button to switch
- Use toolbar to add nodes, draw edges, set source/target
- Click **Find Route** to run the algorithm

---

## 🏗️ Architecture

The project is split into focused single-responsibility files:

```
index.html              → Grid mode UI, keyboard shortcuts, modal logic
graph.html              → Graph mode UI
style.css               → All styling including animations and responsive design

script.js               → Grid initialization, cell creation, animation helpers
grid_algorithms.js      → BFS, DFS, Dijkstra, A* implementations for grid
astar_algo.js           → Standalone A* with Manhattan distance heuristic
grid_maze.js            → Recursive Division maze generator + tool selection
algorithm_comparison.js → Runs all 4 algorithms and renders comparison table

graph_functions.js      → Full graph mode: node/edge creation, freehand roads, path overlay
graph_mode.js           → Graph mode state management and algorithm runners
navbar_functions.js     → Shared toolbar logic, mode switching, drawing tools
dijkstra_algo.js        → Dijkstra for weighted graph mode
bfs_algo.js             → BFS for graph mode
dfs_algo.js             → DFS with async recursion for graph mode
```

**Key design decisions:**
- All algorithms are `async` functions using `await new Promise(setTimeout)` — this yields control back to the browser between each step, enabling smooth frame-by-frame animation without blocking the UI thread
- Grid state is managed entirely through CSS classes (`wall-cell`, `start-cell`, `visited-cell`, `shortest-path-cell`) — no separate state object needed
- Graph mode uses a DOM overlay (`#path-result-overlay`) to highlight the result path without modifying the original edge elements — this keeps the graph structure intact across multiple algorithm runs
- Grid dimensions are calculated dynamically from `window.innerWidth` and `window.innerHeight` at load time, capped between 30–50 columns and 15–25 rows

---

## 📈 Performance & Highlights

- Grid supports up to **50 × 50 = 2,500 cells** rendered as individual DOM elements
- Animation delay is configurable from **5ms (Very Fast) to 100ms (Very Slow)** per cell
- A* uses **Manhattan Distance heuristic** `|r1-r2| + |c1-c2|` — visits significantly fewer cells than BFS/Dijkstra on open grids
- Algorithm Comparison feature runs all 4 algorithms back-to-back and measures execution time using `performance.now()` with **4 decimal places of precision**
- Recursive Division maze generation runs synchronously and fills a 50×50 grid in **under 50ms**
- Graph mode path overlay uses **SVG cloning** for curved freehand roads — the original road shape is preserved exactly in the result highlight
- CSS animations use `transform: scale()` and `border-radius` transitions — GPU-accelerated, no layout reflow during traversal

---

## 🔮 Future Improvements

1. **True Min-Heap Priority Queue** — Current Dijkstra and A* use `array.sort()` as a priority queue (O(n log n) per step). Replacing with a proper binary min-heap would bring it to O(log n) per extraction, noticeably faster on large grids.

2. **Bidirectional Search** — Running BFS/Dijkstra from both start and end simultaneously and meeting in the middle would roughly halve the number of cells visited on large open grids.

3. **Save & Share Grid State** — Serialize the wall layout and start/end positions to a URL query string so users can share specific maze configurations with others.
