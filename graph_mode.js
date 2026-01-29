// Graph Mode Variables
let currentMode = 'grid';
let currentTool = 'node';
let nodes = [];
let edges = [];
let nodeCounter = 0;
let sourceNode = null;
let targetNode = null;
let selectedNode = null;
let isConnecting = false;
let edgeWeights = new Map();
let defaultWeight = 1;

// Switch to Graph Mode
function switchToGraphMode() {
  currentMode = 'graph';
  document.getElementById('grid-container').style.display = 'none';
  document.getElementById('graph-container').style.display = 'flex';
  document.getElementById('graph-mode-btn').style.display = 'none';
  document.getElementById('grid-mode-btn').style.display = 'inline-block';
  
  // Update stats
  document.getElementById('algorithm-stats').innerHTML = 'Graph Mode: Click to add nodes, then select "Add Edge" to connect them';
  
  // Initialize graph canvas
  initializeGraphCanvas();
}

// Switch to Grid Mode
function switchToGridMode() {
  currentMode = 'grid';
  document.getElementById('grid-container').style.display = 'flex';
  document.getElementById('graph-container').style.display = 'none';
  document.getElementById('graph-mode-btn').style.display = 'inline-block';
  document.getElementById('grid-mode-btn').style.display = 'none';
  
  // Update stats
  document.getElementById('algorithm-stats').innerHTML = 'Grid Mode: Click cells to create walls, set start/end points';
}

// Initialize Graph Canvas
function initializeGraphCanvas() {
  const canvas = document.getElementById('graph-canvas');
  canvas.innerHTML = '';
  
  // Add click event listener
  canvas.addEventListener('click', handleCanvasClick);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  
  // Reset counters
  updateNodeCount();
  updateEdgeCount();
}

// Handle Canvas Click
function handleCanvasClick(e) {
  const rect = e.target.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  if (currentTool === 'node') {
    createNode(x, y);
  }
}

// Create Node
function createNode(x, y) {
  const node = {
    id: nodeCounter++,
    x: x - 20, // Center the node
    y: y - 20,
    element: null,
    isSource: false,
    isTarget: false
  };
  
  const nodeElement = document.createElement('div');
  nodeElement.className = 'graph-node';
  nodeElement.style.left = node.x + 'px';
  nodeElement.style.top = node.y + 'px';
  nodeElement.textContent = node.id;
  nodeElement.dataset.nodeId = node.id;
  
  // Add click event for node selection
  nodeElement.addEventListener('click', (e) => {
    e.stopPropagation();
    handleNodeClick(node);
  });
  
  node.element = nodeElement;
  nodes.push(node);
  
  document.getElementById('graph-canvas').appendChild(nodeElement);
  updateNodeCount();
}

// Handle Node Click
function handleNodeClick(node) {
  if (currentTool === 'edge') {
    if (!selectedNode) {
      selectedNode = node;
      node.element.style.border = '3px solid #FF9800';
      document.getElementById('algorithm-stats').innerHTML = 'Select another node to create an edge';
    } else if (selectedNode.id !== node.id) {
      createEdge(selectedNode, node);
      selectedNode.element.style.border = '3px solid #2E7D32';
      selectedNode = null;
      document.getElementById('algorithm-stats').innerHTML = 'Edge created! Select nodes to create more edges';
    }
  } else if (currentTool === 'source') {
    setSourceNode(node);
  } else if (currentTool === 'target') {
    setTargetNode(node);
  }
}

// Create Edge
function createEdge(node1, node2) {
  // Check if edge already exists
  const existingEdge = edges.find(edge => 
    (edge.from === node1.id && edge.to === node2.id) ||
    (edge.from === node2.id && edge.to === node1.id)
  );
  
  if (existingEdge) {
    alert('Edge already exists between these nodes!');
    return;
  }
  
  const weight = parseInt(document.getElementById('edge-weight').value) || 1;
  
  const edge = {
    from: node1.id,
    to: node2.id,
    weight: weight,
    element: null,
    weightElement: null
  };
  
  const [edgeElement, weightElement] = createEdgeElement(node1, node2, weight);
  edge.element = edgeElement;
  edge.weightElement = weightElement;
  edges.push(edge);
  
  const canvas = document.getElementById('graph-canvas');
  canvas.appendChild(edgeElement);
  canvas.appendChild(weightElement);
  
  updateEdgeCount();
  updateTotalDistance();
}

// Create Edge Element
function createEdgeElement(node1, node2, weight) {
  const edge = document.createElement('div');
  edge.className = 'graph-edge';
  
  const x1 = node1.x + 20;
  const y1 = node1.y + 20;
  const x2 = node2.x + 20;
  const y2 = node2.y + 20;
  
  // Add slight curve for visual appeal
  const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * 30;
  const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * 30;
  
  const length = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  
  edge.style.left = x1 + 'px';
  edge.style.top = y1 + 'px';
  edge.style.width = length + 'px';
  edge.style.transform = `rotate(${angle}deg)`;
  
  // Create weight label
  const weightElement = document.createElement('div');
  weightElement.className = 'edge-weight';
  weightElement.textContent = weight;
  weightElement.style.left = midX + 'px';
  weightElement.style.top = midY + 'px';
  
  return [edge, weightElement];
}

// Set Source Node
function setSourceNode(node) {
  if (sourceNode) {
    sourceNode.element.classList.remove('source');
    sourceNode.isSource = false;
  }
  
  sourceNode = node;
  node.element.classList.add('source');
  node.isSource = true;
  document.getElementById('algorithm-stats').innerHTML = `Node ${node.id} set as source`;
}

// Set Target Node
function setTargetNode(node) {
  if (targetNode) {
    targetNode.element.classList.remove('target');
    targetNode.isTarget = false;
  }
  
  targetNode = node;
  node.element.classList.add('target');
  node.isTarget = true;
  document.getElementById('algorithm-stats').innerHTML = `Node ${node.id} set as target`;
}

// Set Tool
function setTool(tool) {
  currentTool = tool;
  
  // Update button states
  document.querySelectorAll('.tool-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(tool + '-tool').classList.add('active');
  
  // Clear selected node if switching tools
  if (selectedNode && tool !== 'edge') {
    selectedNode.element.style.border = '3px solid #2E7D32';
    selectedNode = null;
  }
  
  // Update cursor and instructions
  const canvas = document.getElementById('graph-canvas');
  switch(tool) {
    case 'node':
      canvas.style.cursor = 'crosshair';
      document.getElementById('algorithm-stats').innerHTML = 'Click on canvas to add nodes';
      break;
    case 'edge':
      canvas.style.cursor = 'pointer';
      document.getElementById('algorithm-stats').innerHTML = 'Click on two nodes to create an edge';
      break;
    case 'source':
      canvas.style.cursor = 'pointer';
      document.getElementById('algorithm-stats').innerHTML = 'Click on a node to set as source';
      break;
    case 'target':
      canvas.style.cursor = 'pointer';
      document.getElementById('algorithm-stats').innerHTML = 'Click on a node to set as target';
      break;
  }
}

// Update Node Count
function updateNodeCount() {
  document.getElementById('node-count').textContent = nodes.length;
}

// Update Edge Count
function updateEdgeCount() {
  document.getElementById('edge-count').textContent = edges.length;
}

// Update Total Distance
function updateTotalDistance() {
  const totalWeight = edges.reduce((sum, edge) => sum + (edge.weight || 1), 0);
  document.getElementById('total-distance').textContent = totalWeight;
}

// Clear Graph
function clearGraph() {
  nodes = [];
  edges = [];
  nodeCounter = 0;
  sourceNode = null;
  targetNode = null;
  selectedNode = null;
  edgeWeights.clear();
  
  document.getElementById('graph-canvas').innerHTML = '';
  updateNodeCount();
  updateEdgeCount();
  updateTotalDistance();
  document.getElementById('algorithm-stats').innerHTML = 'Graph cleared. Click to add nodes';
}

// Updated Clear All Function
function clearAll() {
  if (currentMode === 'grid') {
    clearGrid();
  } else {
    clearGraph();
  }
}

// Run Algorithm on Graph
async function runGraphAlgorithm(algorithm) {
  if (!sourceNode || !targetNode) {
    alert('Please set both source and target nodes');
    return;
  }
  
  // Clear previous visualization
  nodes.forEach(node => {
    node.element.classList.remove('visited', 'path');
  });
  edges.forEach(edge => {
    edge.element.classList.remove('visited', 'path');
  });
  
  // Create adjacency list
  const graph = {};
  nodes.forEach(node => {
    graph[node.id] = [];
  });
  
  edges.forEach(edge => {
    graph[edge.from].push(edge.to);
    graph[edge.to].push(edge.from);
  });
  
  let visited = [];
  let path = [];
  
  // Run selected algorithm
  let totalDistance = 0;
  switch(algorithm) {
    case 'bfs':
      [visited, path] = await graphBFS(graph, sourceNode.id, targetNode.id);
      break;
    case 'dfs':
      [visited, path] = await graphDFS(graph, sourceNode.id, targetNode.id);
      break;
    case 'dijkstra':
      [visited, path, totalDistance] = await graphDijkstra(graph, sourceNode.id, targetNode.id);
      break;
    case 'astar':
      [visited, path] = await graphAStar(graph, sourceNode.id, targetNode.id);
      break;
  }
  
  // Visualize results
  await visualizeGraphResults(visited, path, totalDistance || 0);
}

// Graph BFS Implementation
async function graphBFS(graph, start, target) {
  const visited = [];
  const queue = [start];
  const visitedSet = new Set();
  const parent = {};
  
  visitedSet.add(start);
  
  while (queue.length > 0) {
    const current = queue.shift();
    visited.push(current);
    
    if (current === target) break;
    
    for (const neighbor of graph[current] || []) {
      if (!visitedSet.has(neighbor)) {
        visitedSet.add(neighbor);
        parent[neighbor] = current;
        queue.push(neighbor);
      }
    }
  }
  
  // Reconstruct path
  const path = [];
  let current = target;
  while (current !== undefined) {
    path.unshift(current);
    current = parent[current];
  }
  
  return [visited, path];
}

// Graph DFS Implementation
async function graphDFS(graph, start, target) {
  const visited = [];
  const stack = [start];
  const visitedSet = new Set();
  const parent = {};
  
  while (stack.length > 0) {
    const current = stack.pop();
    
    if (visitedSet.has(current)) continue;
    
    visitedSet.add(current);
    visited.push(current);
    
    if (current === target) break;
    
    for (const neighbor of graph[current] || []) {
      if (!visitedSet.has(neighbor)) {
        parent[neighbor] = current;
        stack.push(neighbor);
      }
    }
  }
  
  // Reconstruct path
  const path = [];
  let current = target;
  while (current !== undefined) {
    path.unshift(current);
    current = parent[current];
  }
  
  return [visited, path];
}

// Graph Dijkstra Implementation
async function graphDijkstra(graph, start, target) {
  const distances = {};
  const visited = [];
  const parent = {};
  const pq = [{node: start, dist: 0}];
  
  // Initialize distances
  nodes.forEach(node => {
    distances[node.id] = Infinity;
  });
  distances[start] = 0;
  
  while (pq.length > 0) {
    pq.sort((a, b) => a.dist - b.dist);
    const {node: current, dist} = pq.shift();
    
    if (visited.includes(current)) continue;
    
    visited.push(current);
    
    if (current === target) break;
    
    for (const neighbor of graph[current] || []) {
      // Find edge weight
      const edge = edges.find(e => 
        (e.from === current && e.to === neighbor) ||
        (e.from === neighbor && e.to === current)
      );
      const weight = edge ? edge.weight : 1;
      const newDist = dist + weight;
      
      if (newDist < distances[neighbor]) {
        distances[neighbor] = newDist;
        parent[neighbor] = current;
        pq.push({node: neighbor, dist: newDist});
      }
    }
  }
  
  // Reconstruct path
  const path = [];
  let current = target;
  while (current !== undefined) {
    path.unshift(current);
    current = parent[current];
  }
  
  return [visited, path, distances[target]];
}

// Graph A* Implementation (simplified)
async function graphAStar(graph, start, target) {
  // For simplicity, using same logic as Dijkstra since we don't have coordinates for heuristic
  return await graphDijkstra(graph, start, target);
}

// Visualize Graph Results
async function visualizeGraphResults(visited, path, totalDistance) {
  // Animate visited nodes
  for (let i = 0; i < visited.length; i++) {
    const nodeId = visited[i];
    const node = nodes.find(n => n.id === nodeId);
    if (node && !node.isSource && !node.isTarget) {
      node.element.classList.add('visited');
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  // Animate path
  for (let i = 0; i < path.length - 1; i++) {
    const fromId = path[i];
    const toId = path[i + 1];
    
    // Highlight edge
    const edge = edges.find(e => 
      (e.from === fromId && e.to === toId) || 
      (e.from === toId && e.to === fromId)
    );
    
    if (edge) {
      edge.element.classList.add('path');
    }
    
    // Highlight node
    const node = nodes.find(n => n.id === toId);
    if (node && !node.isTarget) {
      node.element.classList.add('path');
    }
    
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  
  // Calculate total path weight
  let totalWeight = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const edge = edges.find(e => 
      (e.from === path[i] && e.to === path[i + 1]) ||
      (e.from === path[i + 1] && e.to === path[i])
    );
    totalWeight += edge ? edge.weight : 1;
  }
  
  // Update stats
  document.getElementById('algorithm-stats').innerHTML = 
    `Path found! Distance: ${totalWeight}, Nodes visited: ${visited.length}, Path: ${path.join(' → ')}`;
}