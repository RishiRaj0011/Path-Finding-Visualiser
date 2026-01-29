// Navbar functionality for Path Finding Visualizer

// Global variables for drawing tools
let currentDrawingTool = 'wall';
let isMouseDown = false;
let currentMode = 'grid'; // 'grid' or 'graph'
let graphNodes = [];
let graphEdges = [];
let nodeCounter = 0;

// Function to set drawing tool
function setDrawingTool(tool) {
  currentDrawingTool = tool;
  
  // Update active tool button
  document.querySelectorAll('.tool-btn').forEach(btn => btn.classList.remove('active'));
  const toolBtn = document.getElementById(tool + '-tool');
  if (toolBtn) {
    toolBtn.classList.add('active');
  }
  
  // Update cursor by setting data attribute
  const grid = document.getElementById('pathfinding-grid');
  if (grid) {
    grid.setAttribute('data-tool', tool);
  }
}

// Function to generate maze
function generateMaze() {
  clearGrid();
  
  const cells = document.querySelectorAll('.grid-cell');
  
  // Simple random maze generation
  cells.forEach(cell => {
    // Don't place walls on border cells to ensure connectivity
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    
    if (row > 0 && row < 18 && col > 0 && col < 39) {
      if (Math.random() < 0.3) {
        cell.classList.add('wall-cell');
      }
    }
  });
  
  document.getElementById('algorithm-stats').innerHTML = 'Random maze generated! Set start and end points, then run an algorithm.';
}

// Function to switch to grid mode
function switchToGridMode() {
  currentMode = 'grid';
  
  // Update mode buttons
  document.getElementById('grid-mode-btn').classList.add('active');
  document.getElementById('graph-mode-btn').classList.remove('active');
  
  // Show/hide containers
  document.getElementById('grid-container').style.display = 'flex';
  document.getElementById('graph-container').style.display = 'none';
  
  // Show/hide maze button
  document.getElementById('maze-btn').style.display = 'inline-block';
  
  // Update stats
  document.getElementById('algorithm-stats').innerHTML = 'Grid mode active. Set start and end points, then run an algorithm.';
}

// Function to switch to graph mode
function switchToGraphMode() {
  currentMode = 'graph';
  
  // Update mode buttons
  document.getElementById('graph-mode-btn').classList.add('active');
  document.getElementById('grid-mode-btn').classList.remove('active');
  
  // Show/hide containers
  document.getElementById('grid-container').style.display = 'none';
  document.getElementById('graph-container').style.display = 'flex';
  
  // Hide maze button (not applicable for graph mode)
  document.getElementById('maze-btn').style.display = 'none';
  
  // Update stats
  document.getElementById('algorithm-stats').innerHTML = 'Graph mode active. Add nodes and edges, then run an algorithm.';
}

// Function to clear all (works for both modes)
function clearAll() {
  if (currentMode === 'grid') {
    clearGrid();
  } else {
    clearGraph();
  }
}

// Function to clear grid
function clearGrid() {
  const cells = document.querySelectorAll('.grid-cell');
  cells.forEach(cell => {
    cell.classList.remove('wall-cell', 'start-cell', 'end-cell', 'visited-cell', 'shortest-path-cell');
  });
  
  // Reset stats
  const statsElement = document.getElementById('algorithm-stats');
  statsElement.innerHTML = 'Grid cleared. Select source and target points, then run an algorithm.';
}

// Function to clear graph
function clearGraph() {
  const canvas = document.getElementById('graph-canvas');
  canvas.innerHTML = '';
  
  // Reset graph data
  graphNodes = [];
  graphEdges = [];
  nodeCounter = 0;
  
  // Update counters
  updateGraphInfo();
  
  // Reset stats
  document.getElementById('algorithm-stats').innerHTML = 'Graph cleared. Add nodes and edges, then run an algorithm.';
}

// Function to clear visualization but keep walls, start, and end
function clearVisualization() {
  const cells = document.querySelectorAll('.grid-cell');
  cells.forEach(cell => {
    cell.classList.remove('visited-cell', 'shortest-path-cell');
  });
}

// Grid cell click handler
function handleCellClick(cell) {
  switch(currentDrawingTool) {
    case 'start':
      // Remove existing start cell
      document.querySelectorAll('.start-cell').forEach(c => c.classList.remove('start-cell'));
      cell.classList.remove('wall-cell', 'end-cell', 'visited-cell', 'shortest-path-cell');
      cell.classList.add('start-cell');
      break;
    case 'end':
      // Remove existing end cell
      document.querySelectorAll('.end-cell').forEach(c => c.classList.remove('end-cell'));
      cell.classList.remove('wall-cell', 'start-cell', 'visited-cell', 'shortest-path-cell');
      cell.classList.add('end-cell');
      break;
    case 'wall':
      if (!cell.classList.contains('start-cell') && !cell.classList.contains('end-cell')) {
        cell.classList.add('wall-cell');
        cell.classList.remove('visited-cell', 'shortest-path-cell');
      }
      break;
    case 'erase':
      cell.classList.remove('wall-cell', 'start-cell', 'end-cell', 'visited-cell', 'shortest-path-cell');
      break;
  }
}

// Function to update stats in footer
function updateStats(startTime, algorithmName) {
  const endTime = performance.now();
  const executionTime = ((endTime - startTime) / 1000).toFixed(2);
  
  // Count visited cells and path length
  const visitedCells = document.querySelectorAll('.visited-cell').length;
  const pathCells = document.querySelectorAll('.shortest-path-cell').length;
  
  // Format algorithm name for display
  let algoName = algorithmName;
  switch(algorithmName) {
    case 'bfs':
      algoName = 'Breadth First Search';
      break;
    case 'dfs':
      algoName = 'Depth First Search';
      break;
    case 'dijkstra':
      algoName = 'Dijkstra\'s Algorithm';
      break;
    case 'astar':
      algoName = 'A* Search';
      break;
  }
  
  const statsElement = document.getElementById('algorithm-stats');
  statsElement.innerHTML = `Algorithm: <span style="color:#fff">${algoName}</span> | Execution Time: <span style="color:#fff">${executionTime}s</span> | Cells Visited: <span style="color:#fff">${visitedCells}</span> | Path Length: <span style="color:#fff">${pathCells}</span>`;
}

// Graph functionality
let currentGraphTool = 'node';
let selectedNode = null;

// Function to set graph tool
function setTool(tool) {
  currentGraphTool = tool;
  
  // Update active tool button in graph mode
  document.querySelectorAll('#graph-container .tool-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(tool + '-tool').classList.add('active');
}

// Function to update graph info display
function updateGraphInfo() {
  document.getElementById('node-count').textContent = graphNodes.length;
  document.getElementById('edge-count').textContent = graphEdges.length;
  
  // Calculate total distance
  const totalDistance = graphEdges.reduce((sum, edge) => sum + edge.weight, 0);
  document.getElementById('total-distance').textContent = totalDistance;
}

// Function to handle graph canvas clicks
function handleGraphClick(event) {
  const canvas = document.getElementById('graph-canvas');
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  
  switch(currentGraphTool) {
    case 'node':
      createNode(x, y);
      break;
    case 'source':
    case 'target':
      setNodeType(x, y);
      break;
  }
}

// Function to create a new node
function createNode(x, y) {
  const node = {
    id: nodeCounter++,
    x: x,
    y: y,
    type: 'normal'
  };
  
  graphNodes.push(node);
  
  // Create visual node element
  const nodeElement = document.createElement('div');
  nodeElement.className = 'graph-node';
  nodeElement.style.left = (x - 20) + 'px';
  nodeElement.style.top = (y - 20) + 'px';
  nodeElement.textContent = node.id;
  nodeElement.dataset.nodeId = node.id;
  
  // Add click handler for node
  nodeElement.addEventListener('click', (e) => {
    e.stopPropagation();
    handleNodeClick(node.id);
  });
  
  document.getElementById('graph-canvas').appendChild(nodeElement);
  updateGraphInfo();
}

// Function to handle node clicks
function handleNodeClick(nodeId) {
  if (currentGraphTool === 'edge') {
    if (selectedNode === null) {
      selectedNode = nodeId;
      // Highlight selected node
      document.querySelector(`[data-node-id="${nodeId}"]`).style.border = '3px solid yellow';
    } else if (selectedNode !== nodeId) {
      // Create edge between selected node and clicked node
      createEdge(selectedNode, nodeId);
      // Remove highlight
      document.querySelector(`[data-node-id="${selectedNode}"]`).style.border = '';
      selectedNode = null;
    }
  } else if (currentGraphTool === 'source' || currentGraphTool === 'target') {
    setNodeTypeById(nodeId);
  }
}

// Function to set node type
function setNodeTypeById(nodeId) {
  // Reset all nodes of this type
  if (currentGraphTool === 'source') {
    graphNodes.forEach(node => {
      if (node.type === 'source') node.type = 'normal';
    });
    document.querySelectorAll('.graph-node.source').forEach(el => el.classList.remove('source'));
  } else if (currentGraphTool === 'target') {
    graphNodes.forEach(node => {
      if (node.type === 'target') node.type = 'normal';
    });
    document.querySelectorAll('.graph-node.target').forEach(el => el.classList.remove('target'));
  }
  
  // Set new node type
  const node = graphNodes.find(n => n.id === nodeId);
  if (node) {
    node.type = currentGraphTool;
    document.querySelector(`[data-node-id="${nodeId}"]`).classList.add(currentGraphTool);
  }
}

// Function to create edge
function createEdge(fromId, toId) {
  const weight = parseInt(document.getElementById('edge-weight').value) || 1;
  
  const edge = {
    from: fromId,
    to: toId,
    weight: weight
  };
  
  graphEdges.push(edge);
  
  // Create visual edge (simplified line)
  const fromNode = graphNodes.find(n => n.id === fromId);
  const toNode = graphNodes.find(n => n.id === toId);
  
  if (fromNode && toNode) {
    const line = document.createElement('div');
    line.className = 'graph-edge';
    
    // Calculate line position and rotation
    const dx = toNode.x - fromNode.x;
    const dy = toNode.y - fromNode.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    
    line.style.left = fromNode.x + 'px';
    line.style.top = fromNode.y + 'px';
    line.style.width = length + 'px';
    line.style.transform = `rotate(${angle}deg)`;
    
    document.getElementById('graph-canvas').appendChild(line);
    
    // Add weight label
    if (weight > 1) {
      const weightLabel = document.createElement('div');
      weightLabel.className = 'edge-weight';
      weightLabel.textContent = weight;
      weightLabel.style.left = (fromNode.x + toNode.x) / 2 + 'px';
      weightLabel.style.top = (fromNode.y + toNode.y) / 2 + 'px';
      document.getElementById('graph-canvas').appendChild(weightLabel);
    }
  }
  
  updateGraphInfo();
}

// Function to add cell event listeners
function addCellEventListeners() {
  document.querySelectorAll('.grid-cell').forEach(cell => {
    cell.addEventListener('click', () => handleCellClick(cell));
    cell.addEventListener('mouseenter', () => {
      if (isMouseDown && (currentDrawingTool === 'wall' || currentDrawingTool === 'erase')) {
        handleCellClick(cell);
      }
    });
  });
}

// Initialize drawing functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  // Add mouse event listeners for drawing
  document.addEventListener('mousedown', () => { isMouseDown = true; });
  document.addEventListener('mouseup', () => { isMouseDown = false; });
  
  // Add cell event listeners after grid is created
  setTimeout(() => {
    addCellEventListeners();
  }, 100);
  
  // Add graph canvas click listener
  document.getElementById('graph-canvas').addEventListener('click', handleGraphClick);
  
  // Set default tools
  setDrawingTool('wall');
  setTool('node');
  
  // Initialize in grid mode
  switchToGridMode();
  
  // Add window resize handler
  window.addEventListener('resize', () => {
    if (currentMode === 'grid') {
      setTimeout(() => {
        initializeGrid();
        addCellEventListeners();
      }, 100);
    }
  });
});