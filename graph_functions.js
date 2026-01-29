// Graph Mode JavaScript Functions

// Global variables
let currentGraphTool = 'node';
let graphNodes = [];
let graphEdges = [];
let nodeCounter = 0;
let selectedNode = null;
let isDrawingRoad = false;
let roadStartNode = null;
let currentRoadPath = [];
let isRightMouseDown = false;

// Set graph tool
function setGraphTool(tool) {
  currentGraphTool = tool;
  
  // Update active tool button
  document.querySelectorAll('.graph-tool-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(tool + '-tool').classList.add('active');
  
  // Update cursor by setting data attribute
  const canvas = document.getElementById('graph-canvas');
  if (canvas) {
    canvas.setAttribute('data-tool', tool);
  }
  
  // Clear selected node when switching tools
  if (selectedNode !== null) {
    const nodeElement = document.querySelector(`[data-node-id="${selectedNode}"]`);
    if (nodeElement) {
      nodeElement.style.border = '';
    }
    selectedNode = null;
  }
}

// Update graph statistics
function updateGraphStats() {
  document.getElementById('node-count').textContent = graphNodes.length;
  document.getElementById('edge-count').textContent = graphEdges.length;
  
  // Calculate total distance
  const totalDistance = graphEdges.reduce((sum, edge) => sum + edge.weight, 0);
  document.getElementById('total-distance').textContent = totalDistance;
}

// Generate sample map
function generateSampleMap() {
  clearGraph();
  
  // Create sample nodes (places)
  const places = [
    {x: 150, y: 100, name: 'Home'},
    {x: 300, y: 150, name: 'School'},
    {x: 450, y: 120, name: 'Mall'},
    {x: 200, y: 250, name: 'Park'},
    {x: 400, y: 280, name: 'Hospital'},
    {x: 550, y: 200, name: 'Airport'}
  ];
  
  // Create nodes
  places.forEach((place, index) => {
    const node = {
      id: nodeCounter++,
      x: place.x,
      y: place.y,
      type: 'normal',
      name: place.name
    };
    graphNodes.push(node);
    
    // Create visual node
    const nodeElement = document.createElement('div');
    nodeElement.className = 'graph-node';
    nodeElement.style.left = (place.x - 20) + 'px';
    nodeElement.style.top = (place.y - 20) + 'px';
    nodeElement.textContent = node.id;
    nodeElement.dataset.nodeId = node.id;
    nodeElement.title = place.name;
    
    nodeElement.addEventListener('click', (e) => {
      e.stopPropagation();
      handleNodeClick(node.id);
    });
    
    document.getElementById('graph-canvas').appendChild(nodeElement);
  });
  
  // Create sample roads (edges)
  const roads = [
    [0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5]
  ];
  
  roads.forEach(([from, to]) => {
    const fromNode = graphNodes[from];
    const toNode = graphNodes[to];
    
    // Calculate distance
    const dx = toNode.x - fromNode.x;
    const dy = toNode.y - fromNode.y;
    const weight = Math.max(1, Math.round(Math.sqrt(dx * dx + dy * dy) / 10));
    
    const edge = {
      from: fromNode.id,
      to: toNode.id,
      weight: weight
    };
    
    graphEdges.push(edge);
    
    // Create visual edge
    const line = document.createElement('div');
    line.className = 'graph-edge';
    line.dataset.edgeId = `${fromNode.id}-${toNode.id}`;
    
    const length = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    
    line.style.left = fromNode.x + 'px';
    line.style.top = fromNode.y + 'px';
    line.style.width = length + 'px';
    line.style.transform = `rotate(${angle}deg)`;
    
    document.getElementById('graph-canvas').appendChild(line);
    
    // Add weight label
    const weightLabel = document.createElement('div');
    weightLabel.className = 'edge-weight';
    weightLabel.textContent = weight + 'km';
    weightLabel.style.left = (fromNode.x + toNode.x) / 2 + 'px';
    weightLabel.style.top = (fromNode.y + toNode.y) / 2 + 'px';
    document.getElementById('graph-canvas').appendChild(weightLabel);
  });
  
  updateGraphStats();
  document.getElementById('algorithm-stats').innerHTML = 'Sample map loaded! Set source and target locations, then find the shortest route.';
}

// Handle canvas clicks
function handleCanvasClick(event) {
  if (event.button !== 0) return; // Only left click
  
  const canvas = document.getElementById('graph-canvas');
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  
  switch(currentGraphTool) {
    case 'node':
      createNode(x, y);
      break;
  }
}

// Handle mouse events for road drawing
function handleMouseDown(event) {
  const canvas = document.getElementById('graph-canvas');
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  
  if (currentGraphTool === 'freehand') {
    if (event.button === 0 || event.button === 2) { // Left or right click
      event.preventDefault();
      const nearNode = findNearestNode(x, y);
      if (nearNode) {
        startRoadDrawing(nearNode, x, y);
      }
    }
  }
}

function handleMouseMove(event) {
  if (isDrawingRoad && currentGraphTool === 'freehand') {
    const canvas = document.getElementById('graph-canvas');
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    continueRoadDrawing(x, y);
  }
}

function handleMouseUp(event) {
  if (isDrawingRoad && currentGraphTool === 'freehand') {
    const canvas = document.getElementById('graph-canvas');
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    endRoadDrawing(x, y);
  }
}

function handleContextMenu(event) {
  if (currentGraphTool === 'freehand') {
    event.preventDefault();
  }
  return false;
}

// Create a new node
function createNode(x, y) {
  const node = {
    id: nodeCounter++,
    x: x,
    y: y,
    type: 'normal'
  };
  
  graphNodes.push(node);
  
  // Create visual node
  const nodeElement = document.createElement('div');
  nodeElement.className = 'graph-node';
  nodeElement.style.left = (x - 20) + 'px';
  nodeElement.style.top = (y - 20) + 'px';
  nodeElement.textContent = node.id;
  nodeElement.dataset.nodeId = node.id;
  
  // Add click handler
  nodeElement.addEventListener('click', (e) => {
    e.stopPropagation();
    handleNodeClick(node.id);
  });
  
  document.getElementById('graph-canvas').appendChild(nodeElement);
  updateGraphStats();
}

// Handle node clicks
function handleNodeClick(nodeId) {
  if (currentGraphTool === 'edge') {
    if (selectedNode === null) {
      selectedNode = nodeId;
      document.querySelector(`[data-node-id="${nodeId}"]`).style.border = '3px solid yellow';
    } else if (selectedNode !== nodeId) {
      createEdge(selectedNode, nodeId);
      document.querySelector(`[data-node-id="${selectedNode}"]`).style.border = '';
      selectedNode = null;
    } else {
      // Deselect if clicking same node
      document.querySelector(`[data-node-id="${selectedNode}"]`).style.border = '';
      selectedNode = null;
    }
  } else if (currentGraphTool === 'source') {
    const node = graphNodes.find(n => n.id === nodeId);
    if (node && node.type === 'source') {
      // Deselect if already source
      deselectNode(nodeId);
    } else {
      setNodeType(nodeId, 'source');
    }
  } else if (currentGraphTool === 'target') {
    const node = graphNodes.find(n => n.id === nodeId);
    if (node && node.type === 'target') {
      // Deselect if already target
      deselectNode(nodeId);
    } else {
      setNodeType(nodeId, 'target');
    }
  }
}

// Set node type (source/target)
function setNodeType(nodeId, type) {
  // Reset all nodes of this type
  graphNodes.forEach(node => {
    if (node.type === type) {
      node.type = 'normal';
      document.querySelector(`[data-node-id="${node.id}"]`).classList.remove(type);
    }
  });
  
  // Set new node type
  const node = graphNodes.find(n => n.id === nodeId);
  if (node) {
    node.type = type;
    document.querySelector(`[data-node-id="${nodeId}"]`).classList.add(type);
  }
}

// Toggle weight mode
function toggleWeightMode() {
  const autoWeight = document.getElementById('auto-weight').checked;
  const manualInput = document.getElementById('edge-weight');
  
  if (autoWeight) {
    manualInput.disabled = true;
    manualInput.style.opacity = '0.5';
    manualInput.title = 'Weight will be calculated automatically based on distance';
  } else {
    manualInput.disabled = false;
    manualInput.style.opacity = '1';
    manualInput.title = 'Enter custom weight for roads';
  }
}

// Create edge between two nodes
function createEdge(fromId, toId) {
  const autoWeight = document.getElementById('auto-weight').checked;
  let weight;
  
  if (autoWeight) {
    // Calculate actual distance between nodes
    const fromNode = graphNodes.find(n => n.id === fromId);
    const toNode = graphNodes.find(n => n.id === toId);
    const dx = toNode.x - fromNode.x;
    const dy = toNode.y - fromNode.y;
    weight = Math.round(Math.sqrt(dx * dx + dy * dy) / 15); // Scale for realistic distances
    weight = Math.max(1, weight); // Minimum weight of 1
  } else {
    weight = parseInt(document.getElementById('edge-weight').value) || 1;
  }
  
  // Check if edge already exists
  const existingEdge = graphEdges.find(e => 
    (e.from === fromId && e.to === toId) || (e.from === toId && e.to === fromId)
  );
  
  if (existingEdge) {
    alert('Road already exists between these places!');
    return;
  }
  
  const edge = {
    from: fromId,
    to: toId,
    weight: weight,
    type: 'straight'
  };
  
  graphEdges.push(edge);
  
  // Create visual straight edge
  const fromNode = graphNodes.find(n => n.id === fromId);
  const toNode = graphNodes.find(n => n.id === toId);
  
  if (fromNode && toNode) {
    const line = document.createElement('div');
    line.className = 'graph-edge straight-road';
    line.dataset.edgeId = `${fromId}-${toId}`;
    line.dataset.edgeType = 'straight';
    
    // Calculate line position and rotation
    const dx = toNode.x - fromNode.x;
    const dy = toNode.y - fromNode.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    
    line.style.left = fromNode.x + 'px';
    line.style.top = fromNode.y + 'px';
    line.style.width = length + 'px';
    line.style.transform = `rotate(${angle}deg)`;
    line.style.transformOrigin = '0 50%';
    line.style.backgroundColor = '#666';
    line.style.height = '4px';
    line.style.zIndex = '5';
    
    document.getElementById('graph-canvas').appendChild(line);
    
    // Add weight label
    const weightLabel = document.createElement('div');
    weightLabel.className = 'edge-weight';
    weightLabel.textContent = weight + 'km';
    weightLabel.style.left = (fromNode.x + toNode.x) / 2 + 'px';
    weightLabel.style.top = (fromNode.y + toNode.y) / 2 - 15 + 'px';
    weightLabel.style.backgroundColor = 'rgba(255,255,255,0.9)';
    weightLabel.style.padding = '2px 6px';
    weightLabel.style.borderRadius = '3px';
    weightLabel.style.fontSize = '11px';
    weightLabel.style.fontWeight = 'bold';
    document.getElementById('graph-canvas').appendChild(weightLabel);
  }
  
  updateGraphStats();
}

// Road drawing functions
function startRoadDrawing(startNode, x, y) {
  isDrawingRoad = true;
  roadStartNode = startNode;
  currentRoadPath = [{x: startNode.x, y: startNode.y}];
  
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.style.position = 'absolute';
  svg.style.top = '0';
  svg.style.left = '0';
  svg.style.width = '100%';
  svg.style.height = '100%';
  svg.style.pointerEvents = 'none';
  svg.style.zIndex = '1';
  svg.id = 'current-road';
  
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('stroke', '#FF5722');
  path.setAttribute('stroke-width', '4');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke-dasharray', '5,5');
  path.id = 'drawing-road';
  
  svg.appendChild(path);
  document.getElementById('graph-canvas').appendChild(svg);
  
  document.querySelector(`[data-node-id="${startNode.id}"]`).style.boxShadow = '0 0 15px #FF5722';
}

function continueRoadDrawing(x, y) {
  currentRoadPath.push({x, y});
  
  const path = document.getElementById('drawing-road');
  if (path && currentRoadPath.length > 1) {
    let pathData = `M ${currentRoadPath[0].x} ${currentRoadPath[0].y}`;
    for (let i = 1; i < currentRoadPath.length; i++) {
      pathData += ` L ${currentRoadPath[i].x} ${currentRoadPath[i].y}`;
    }
    path.setAttribute('d', pathData);
  }
}

function endRoadDrawing(x, y) {
  isDrawingRoad = false;
  
  document.querySelector(`[data-node-id="${roadStartNode.id}"]`).style.boxShadow = '';
  
  if (currentRoadPath.length > 5) {
    const endNode = findNearestNode(x, y);
    
    if (endNode && endNode.id !== roadStartNode.id) {
      const existingEdge = graphEdges.find(e => 
        (e.from === roadStartNode.id && e.to === endNode.id) || 
        (e.from === endNode.id && e.to === roadStartNode.id)
      );
      
      if (existingEdge) {
        alert('Road already exists between these places!');
        removeCurrentRoad();
        return;
      }
      
      // Adjust path to properly connect to end node
      currentRoadPath[currentRoadPath.length - 1] = {x: endNode.x, y: endNode.y};
      
      let roadLength = 0;
      for (let i = 1; i < currentRoadPath.length; i++) {
        const dx = currentRoadPath[i].x - currentRoadPath[i-1].x;
        const dy = currentRoadPath[i].y - currentRoadPath[i-1].y;
        roadLength += Math.sqrt(dx * dx + dy * dy);
      }
      
      // Calculate weight based on mode
      const autoWeight = document.getElementById('auto-weight').checked;
      let weight;
      
      if (autoWeight) {
        weight = Math.max(1, Math.round(roadLength / 15));
      } else {
        weight = parseInt(document.getElementById('edge-weight').value) || 1;
      }
      
      const edge = {
        from: roadStartNode.id,
        to: endNode.id,
        weight: weight,
        path: currentRoadPath,
        type: 'curved'
      };
      
      graphEdges.push(edge);
      
      // Convert to permanent curved road
      const svg = document.getElementById('current-road');
      svg.id = `road-${roadStartNode.id}-${endNode.id}`;
      svg.classList.add('curved-road');
      svg.dataset.edgeId = `${roadStartNode.id}-${endNode.id}`;
      svg.dataset.edgeType = 'curved';
      
      const path = document.getElementById('drawing-road');
      path.setAttribute('stroke', '#666');
      path.setAttribute('stroke-dasharray', 'none');
      path.setAttribute('stroke-width', '4');
      path.id = `path-${roadStartNode.id}-${endNode.id}`;
      
      // Update path to ensure proper connection
      let pathData = `M ${currentRoadPath[0].x} ${currentRoadPath[0].y}`;
      for (let i = 1; i < currentRoadPath.length; i++) {
        pathData += ` L ${currentRoadPath[i].x} ${currentRoadPath[i].y}`;
      }
      path.setAttribute('d', pathData);
      
      // Add weight label with better positioning
      const midIndex = Math.floor(currentRoadPath.length / 2);
      const midPoint = currentRoadPath[midIndex];
      const weightLabel = document.createElement('div');
      weightLabel.className = 'edge-weight curved-weight';
      weightLabel.textContent = weight + 'km';
      weightLabel.style.left = midPoint.x + 'px';
      weightLabel.style.top = midPoint.y - 15 + 'px';
      weightLabel.style.backgroundColor = 'rgba(255,255,255,0.9)';
      weightLabel.style.padding = '2px 6px';
      weightLabel.style.borderRadius = '3px';
      weightLabel.style.fontSize = '11px';
      weightLabel.style.fontWeight = 'bold';
      weightLabel.style.border = '1px solid #ccc';
      document.getElementById('graph-canvas').appendChild(weightLabel);
      
      updateGraphStats();
    } else {
      removeCurrentRoad();
    }
  } else {
    removeCurrentRoad();
  }
  
  currentRoadPath = [];
  roadStartNode = null;
}

function removeCurrentRoad() {
  const svg = document.getElementById('current-road');
  if (svg) svg.remove();
}

// Create path overlay that follows original road shapes
function createPathOverlay(pathSegments) {
  // Remove existing overlay
  const existingOverlay = document.getElementById('path-result-overlay');
  if (existingOverlay) existingOverlay.remove();
  
  // Create overlay container
  const overlay = document.createElement('div');
  overlay.id = 'path-result-overlay';
  overlay.style.position = 'absolute';
  overlay.style.top = '0';
  overlay.style.left = '0';
  overlay.style.width = '100%';
  overlay.style.height = '100%';
  overlay.style.pointerEvents = 'none';
  overlay.style.zIndex = '30';
  
  // Create path overlay for each segment following original road shape
  pathSegments.forEach((segment, index) => {
    const fromNode = graphNodes.find(n => n.id === segment.from);
    const toNode = graphNodes.find(n => n.id === segment.to);
    
    if (fromNode && toNode) {
      // Find the original edge/road element
      const originalEdge = document.querySelector(`[data-edge-id="${segment.from}-${segment.to}"], [data-edge-id="${segment.to}-${segment.from}"]`);
      
      if (originalEdge) {
        // Check if it's a curved road or straight road
        if (segment.type === 'curved' || originalEdge.classList.contains('curved-road')) {
          // For curved roads, clone the SVG path and modify it
          const originalPath = originalEdge.querySelector('path');
          if (originalPath) {
            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.style.position = 'absolute';
            svg.style.top = '0';
            svg.style.left = '0';
            svg.style.width = '100%';
            svg.style.height = '100%';
            svg.style.pointerEvents = 'none';
            
            const pathClone = originalPath.cloneNode(true);
            pathClone.setAttribute('stroke', '#FF4444');
            pathClone.setAttribute('stroke-width', '8');
            pathClone.setAttribute('stroke-linecap', 'round');
            pathClone.style.filter = 'drop-shadow(0 0 10px rgba(255, 68, 68, 0.8))';
            
            // Add pulsing animation
            const animate = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
            animate.setAttribute('attributeName', 'stroke-width');
            animate.setAttribute('values', '8;10;8');
            animate.setAttribute('dur', '2s');
            animate.setAttribute('repeatCount', 'indefinite');
            pathClone.appendChild(animate);
            
            svg.appendChild(pathClone);
            overlay.appendChild(svg);
          }
        } else {
          // For straight roads, create overlay line with same position and rotation
          const overlayLine = document.createElement('div');
          overlayLine.className = 'path-overlay-line';
          overlayLine.style.position = 'absolute';
          overlayLine.style.backgroundColor = '#FF4444';
          overlayLine.style.height = '8px';
          overlayLine.style.borderRadius = '4px';
          overlayLine.style.boxShadow = '0 0 15px rgba(255, 68, 68, 0.8)';
          overlayLine.style.zIndex = '30';
          overlayLine.style.animation = 'pathPulse 2s infinite';
          
          // Copy position and rotation from original edge
          overlayLine.style.left = originalEdge.style.left;
          overlayLine.style.top = originalEdge.style.top;
          overlayLine.style.width = originalEdge.style.width;
          overlayLine.style.transform = originalEdge.style.transform;
          overlayLine.style.transformOrigin = originalEdge.style.transformOrigin || '0 50%';
          
          overlay.appendChild(overlayLine);
        }
        
        // Add direction arrow at midpoint
        const midX = (fromNode.x + toNode.x) / 2;
        const midY = (fromNode.y + toNode.y) / 2;
        const angle = Math.atan2(toNode.y - fromNode.y, toNode.x - fromNode.x);
        
        const arrow = document.createElement('div');
        arrow.className = 'path-arrow';
        arrow.innerHTML = '▶';
        arrow.style.position = 'absolute';
        arrow.style.left = midX - 8 + 'px';
        arrow.style.top = midY - 8 + 'px';
        arrow.style.color = '#FF4444';
        arrow.style.fontSize = '16px';
        arrow.style.fontWeight = 'bold';
        arrow.style.textShadow = '0 0 8px rgba(255, 68, 68, 0.8)';
        arrow.style.transform = `rotate(${angle}rad)`;
        arrow.style.zIndex = '35';
        arrow.style.animation = 'arrowPulse 2s infinite';
        
        overlay.appendChild(arrow);
      }
    }
  });
  
  // Add path nodes overlay (small circles on path nodes)
  const pathNodeIds = new Set();
  pathSegments.forEach(segment => {
    pathNodeIds.add(segment.from);
    pathNodeIds.add(segment.to);
  });
  
  pathNodeIds.forEach(nodeId => {
    const node = graphNodes.find(n => n.id === nodeId);
    if (node && node.type !== 'source' && node.type !== 'target') {
      const circle = document.createElement('div');
      circle.className = 'path-node-circle';
      circle.style.position = 'absolute';
      circle.style.left = node.x - 8 + 'px';
      circle.style.top = node.y - 8 + 'px';
      circle.style.width = '16px';
      circle.style.height = '16px';
      circle.style.border = '3px solid #FF4444';
      circle.style.borderRadius = '50%';
      circle.style.backgroundColor = 'transparent';
      circle.style.boxShadow = '0 0 12px rgba(255, 68, 68, 0.8)';
      circle.style.zIndex = '35';
      circle.style.animation = 'nodePulse 2s infinite';
      
      overlay.appendChild(circle);
    }
  });
  
  document.getElementById('graph-canvas').appendChild(overlay);
}

// Find nearest node to given coordinates
function findNearestNode(x, y) {
  let nearest = null;
  let minDistance = 40; // Tighter snap distance
  
  graphNodes.forEach(node => {
    const dx = node.x - x;
    const dy = node.y - y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < minDistance) {
      minDistance = distance;
      nearest = node;
    }
  });
  
  return nearest;
}

// Deselect source/target nodes
function deselectNode(nodeId) {
  const node = graphNodes.find(n => n.id === nodeId);
  if (node && (node.type === 'source' || node.type === 'target')) {
    node.type = 'normal';
    const nodeElement = document.querySelector(`[data-node-id="${nodeId}"]`);
    if (nodeElement) {
      nodeElement.classList.remove('source', 'target');
    }
  }
}

// Clear the entire graph
function clearGraph() {
  const canvas = document.getElementById('graph-canvas');
  canvas.innerHTML = '';
  
  graphNodes = [];
  graphEdges = [];
  nodeCounter = 0;
  selectedNode = null;
  
  updateGraphStats();
  document.getElementById('algorithm-stats').innerHTML = 'Graph cleared. Create nodes and edges, then run an algorithm.';
}

// Clear only visualization (keep graph structure)
function clearVisualization() {
  clearAllVisualization();
  document.getElementById('algorithm-stats').innerHTML = 'Visualization cleared. Graph structure preserved.';
}

// Run selected algorithm with comprehensive validation
function runGraphAlgorithm() {
  const algorithm = document.getElementById('graph-algorithm').value;
  const sourceNode = graphNodes.find(n => n.type === 'source');
  const targetNode = graphNodes.find(n => n.type === 'target');
  
  // Comprehensive validation
  if (graphNodes.length === 0) {
    alert('Please create some places first!');
    document.getElementById('algorithm-stats').innerHTML = 'No places found. Create nodes first.';
    return;
  }
  
  if (graphNodes.length < 2) {
    alert('Please create at least 2 places!');
    document.getElementById('algorithm-stats').innerHTML = 'Need at least 2 places to find a route.';
    return;
  }
  
  if (graphEdges.length === 0) {
    alert('Please create some roads between places!');
    document.getElementById('algorithm-stats').innerHTML = 'No roads found. Connect places with roads first.';
    return;
  }
  
  if (!sourceNode) {
    alert('Please set a source location!');
    document.getElementById('algorithm-stats').innerHTML = 'Source location not set. Click "Set Source" and select a place.';
    return;
  }
  
  if (!targetNode) {
    alert('Please set a target location!');
    document.getElementById('algorithm-stats').innerHTML = 'Target location not set. Click "Set Target" and select a place.';
    return;
  }
  
  if (sourceNode.id === targetNode.id) {
    alert('Source and target cannot be the same place!');
    document.getElementById('algorithm-stats').innerHTML = 'Source and target are the same. Please select different locations.';
    return;
  }
  
  // Check if graph is connected (path exists)
  if (!isGraphConnected(sourceNode.id, targetNode.id)) {
    alert('No route exists between source and target!');
    document.getElementById('algorithm-stats').innerHTML = 'No route found. The places are not connected by roads.';
    return;
  }
  
  // Clear only previous algorithm visualization, not the result path
  clearPreviousVisualization();
  
  // Start timing
  const startTime = performance.now();
  
  // Run algorithm
  let result;
  switch(algorithm) {
    case 'dijkstra':
      result = runDijkstraOnGraph(sourceNode.id, targetNode.id);
      break;
    case 'bfs':
      result = runBFSOnGraph(sourceNode.id, targetNode.id);
      break;
    case 'dfs':
      result = runDFSOnGraph(sourceNode.id, targetNode.id);
      break;
    case 'astar':
      result = runAStarOnGraph(sourceNode.id, targetNode.id);
      break;
    default:
      result = runDijkstraOnGraph(sourceNode.id, targetNode.id);
  }
  
  // Visualize result
  visualizeResult(result, startTime, algorithm);
}

// Check if graph is connected between two nodes
function isGraphConnected(sourceId, targetId) {
  const visited = new Set();
  const queue = [sourceId];
  visited.add(sourceId);
  
  while (queue.length > 0) {
    const current = queue.shift();
    
    if (current === targetId) {
      return true;
    }
    
    const neighbors = graphEdges.filter(edge => 
      edge.from === current || edge.to === current
    );
    
    neighbors.forEach(edge => {
      const neighborId = edge.from === current ? edge.to : edge.from;
      if (!visited.has(neighborId)) {
        visited.add(neighborId);
        queue.push(neighborId);
      }
    });
  }
  
  return false;
}

// Simple Dijkstra implementation for graph
function runDijkstraOnGraph(sourceId, targetId) {
  const distances = {};
  const previous = {};
  const visited = new Set();
  const queue = [];
  
  // Initialize distances
  graphNodes.forEach(node => {
    distances[node.id] = node.id === sourceId ? 0 : Infinity;
    queue.push(node.id);
  });
  
  const visitedOrder = [];
  
  while (queue.length > 0) {
    // Find node with minimum distance
    let minNode = queue.reduce((min, nodeId) => 
      distances[nodeId] < distances[min] ? nodeId : min
    );
    
    // Remove from queue
    queue.splice(queue.indexOf(minNode), 1);
    visited.add(minNode);
    visitedOrder.push(minNode);
    
    if (minNode === targetId) break;
    
    // Check neighbors
    const neighbors = graphEdges.filter(edge => 
      edge.from === minNode || edge.to === minNode
    );
    
    neighbors.forEach(edge => {
      const neighborId = edge.from === minNode ? edge.to : edge.from;
      if (!visited.has(neighborId)) {
        const newDistance = distances[minNode] + edge.weight;
        if (newDistance < distances[neighborId]) {
          distances[neighborId] = newDistance;
          previous[neighborId] = minNode;
        }
      }
    });
  }
  
  // Reconstruct path
  const path = [];
  let current = targetId;
  while (current !== undefined) {
    path.unshift(current);
    current = previous[current];
  }
  
  return {
    visited: visitedOrder,
    path: path.length > 1 ? path : [],
    distance: distances[targetId]
  };
}

// Simple BFS implementation
function runBFSOnGraph(sourceId, targetId) {
  const visited = new Set();
  const queue = [sourceId];
  const previous = {};
  const visitedOrder = [];
  
  visited.add(sourceId);
  
  while (queue.length > 0) {
    const current = queue.shift();
    visitedOrder.push(current);
    
    if (current === targetId) break;
    
    const neighbors = graphEdges.filter(edge => 
      edge.from === current || edge.to === current
    );
    
    neighbors.forEach(edge => {
      const neighborId = edge.from === current ? edge.to : edge.from;
      if (!visited.has(neighborId)) {
        visited.add(neighborId);
        previous[neighborId] = current;
        queue.push(neighborId);
      }
    });
  }
  
  // Reconstruct path
  const path = [];
  let current = targetId;
  while (current !== undefined) {
    path.unshift(current);
    current = previous[current];
  }
  
  return {
    visited: visitedOrder,
    path: path.length > 1 ? path : [],
    distance: path.length - 1
  };
}

// Simple DFS implementation
function runDFSOnGraph(sourceId, targetId) {
  const visited = new Set();
  const visitedOrder = [];
  const previous = {};
  
  function dfs(nodeId) {
    visited.add(nodeId);
    visitedOrder.push(nodeId);
    
    if (nodeId === targetId) return true;
    
    const neighbors = graphEdges.filter(edge => 
      edge.from === nodeId || edge.to === nodeId
    );
    
    for (const edge of neighbors) {
      const neighborId = edge.from === nodeId ? edge.to : edge.from;
      if (!visited.has(neighborId)) {
        previous[neighborId] = nodeId;
        if (dfs(neighborId)) return true;
      }
    }
    
    return false;
  }
  
  const found = dfs(sourceId);
  
  // Reconstruct path
  const path = [];
  if (found) {
    let current = targetId;
    while (current !== undefined) {
      path.unshift(current);
      current = previous[current];
    }
  }
  
  return {
    visited: visitedOrder,
    path: path,
    distance: path.length - 1
  };
}

// A* implementation for graph
function runAStarOnGraph(sourceId, targetId) {
  const openSet = [sourceId];
  const closedSet = new Set();
  const gScore = {};
  const fScore = {};
  const previous = {};
  const visitedOrder = [];
  
  // Initialize scores
  graphNodes.forEach(node => {
    gScore[node.id] = node.id === sourceId ? 0 : Infinity;
    fScore[node.id] = node.id === sourceId ? heuristicDistance(sourceId, targetId) : Infinity;
  });
  
  while (openSet.length > 0) {
    // Find node with lowest f score
    let current = openSet.reduce((min, nodeId) => 
      fScore[nodeId] < fScore[min] ? nodeId : min
    );
    
    // Remove from open set
    openSet.splice(openSet.indexOf(current), 1);
    closedSet.add(current);
    visitedOrder.push(current);
    
    if (current === targetId) {
      // Reconstruct path
      const path = [];
      let curr = targetId;
      while (curr !== undefined) {
        path.unshift(curr);
        curr = previous[curr];
      }
      
      return {
        visited: visitedOrder,
        path: path,
        distance: gScore[targetId]
      };
    }
    
    // Check neighbors
    const neighbors = graphEdges.filter(edge => 
      edge.from === current || edge.to === current
    );
    
    neighbors.forEach(edge => {
      const neighborId = edge.from === current ? edge.to : edge.from;
      
      if (closedSet.has(neighborId)) return;
      
      const tentativeG = gScore[current] + edge.weight;
      
      if (!openSet.includes(neighborId)) {
        openSet.push(neighborId);
      } else if (tentativeG >= gScore[neighborId]) {
        return;
      }
      
      previous[neighborId] = current;
      gScore[neighborId] = tentativeG;
      fScore[neighborId] = gScore[neighborId] + heuristicDistance(neighborId, targetId);
    });
  }
  
  return {
    visited: visitedOrder,
    path: [],
    distance: Infinity
  };
}

// Heuristic function for A* (Euclidean distance)
function heuristicDistance(nodeId1, nodeId2) {
  const node1 = graphNodes.find(n => n.id === nodeId1);
  const node2 = graphNodes.find(n => n.id === nodeId2);
  
  if (!node1 || !node2) return 0;
  
  const dx = node2.x - node1.x;
  const dy = node2.y - node1.y;
  return Math.sqrt(dx * dx + dy * dy) / 15; // Scale for reasonable heuristic
}

// Clear previous visualization but preserve path result
function clearPreviousVisualization() {
  // Only clear visited highlights from nodes
  document.querySelectorAll('.graph-node').forEach(node => {
    node.classList.remove('visited');
    // Reset visited styling only
    if (node.style.backgroundColor === 'rgb(156, 39, 176)') {
      node.style.backgroundColor = '';
      node.style.boxShadow = '';
    }
  });
  
  // Don't touch edges - keep them in original state
  // Path result will be shown via overlay, not by modifying original elements
}

// Clear all visualization including path result
function clearAllVisualization() {
  // Clear node visited highlights only
  document.querySelectorAll('.graph-node').forEach(node => {
    node.classList.remove('visited');
    // Reset only visited styling, keep original node colors
    if (node.classList.contains('visited')) {
      node.style.backgroundColor = '';
      node.style.boxShadow = '';
    }
  });
  
  // Remove path result overlay
  const overlay = document.getElementById('path-result-overlay');
  if (overlay) overlay.remove();
}

// Visualize algorithm result with comprehensive checking
async function visualizeResult(result, startTime, algorithm) {
  const { visited, path, distance } = result;
  
  // Clear any previous visualization
  clearPreviousVisualization();
  
  // Validate result data
  if (!visited || !Array.isArray(visited)) {
    console.error('Invalid visited data:', visited);
    document.getElementById('algorithm-stats').innerHTML = '❌ Algorithm error: Invalid visited data';
    return;
  }
  
  if (!path || !Array.isArray(path)) {
    console.error('Invalid path data:', path);
    document.getElementById('algorithm-stats').innerHTML = '❌ Algorithm error: Invalid path data';
    return;
  }
  
  // Animate visited nodes with validation
  for (let i = 0; i < visited.length; i++) {
    const nodeId = visited[i];
    const nodeElement = document.querySelector(`[data-node-id="${nodeId}"]`);
    
    if (nodeElement && !nodeElement.classList.contains('source') && !nodeElement.classList.contains('target')) {
      nodeElement.classList.add('visited');
      nodeElement.style.backgroundColor = '#9C27B0';
      nodeElement.style.boxShadow = '0 0 10px rgba(156, 39, 176, 0.6)';
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  // Show path result with overlay (keep original roads unchanged)
  let totalPathDistance = 0;
  let pathSegments = [];
  
  if (path.length > 1) {
    for (let i = 0; i < path.length - 1; i++) {
      const fromId = path[i];
      const toId = path[i + 1];
      
      // Find the edge between these nodes
      const edge = graphEdges.find(e => 
        (e.from === fromId && e.to === toId) || (e.from === toId && e.to === fromId)
      );
      
      if (edge) {
        totalPathDistance += edge.weight;
        pathSegments.push({
          from: fromId,
          to: toId,
          weight: edge.weight,
          type: edge.type || 'straight'
        });
      }
    }
    
    // Create path overlay without changing original roads
    if (pathSegments.length > 0) {
      createPathOverlay(pathSegments);
    }
  }
  
  // Calculate execution time
  const endTime = performance.now();
  const executionTime = ((endTime - startTime) / 1000).toFixed(3);
  
  // Format algorithm name
  let algoName = algorithm;
  switch(algorithm) {
    case 'dijkstra': algoName = 'Dijkstra\'s Algorithm'; break;
    case 'bfs': algoName = 'Breadth First Search'; break;
    case 'dfs': algoName = 'Depth First Search'; break;
    case 'astar': algoName = 'A* Search'; break;
  }
  
  // Generate comprehensive result display
  const statsElement = document.getElementById('algorithm-stats');
  
  if (path.length > 1) {
    // Successful path found
    const sourceNode = graphNodes.find(n => n.type === 'source');
    const targetNode = graphNodes.find(n => n.type === 'target');
    
    let resultHTML = `
      <div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap;">
        <span style="color: #4CAF50; font-weight: bold;">✅ ROUTE FOUND!</span>
        <span><strong>Algorithm:</strong> ${algoName}</span>
        <span><strong>Distance:</strong> ${totalPathDistance}km</span>
        <span><strong>Stops:</strong> ${path.length} places</span>
        <span><strong>Roads Used:</strong> ${pathSegments.length}</span>
        <span><strong>Places Explored:</strong> ${visited.length}</span>
        <span><strong>Time:</strong> ${executionTime}s</span>
      </div>
    `;
    
    // Add route details
    if (pathSegments.length > 0) {
      resultHTML += `<div style="margin-top: 8px; font-size: 0.9em; color: #666;">Route: `;
      for (let i = 0; i < pathSegments.length; i++) {
        const segment = pathSegments[i];
        resultHTML += `Place ${segment.from} → Place ${segment.to} (${segment.weight}km)`;
        if (i < pathSegments.length - 1) resultHTML += ` → `;
      }
      resultHTML += `</div>`;
    }
    
    statsElement.innerHTML = resultHTML;
  } else {
    // No path found
    statsElement.innerHTML = `
      <div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap;">
        <span style="color: #F44336; font-weight: bold;">❌ NO ROUTE EXISTS</span>
        <span><strong>Algorithm:</strong> ${algoName}</span>
        <span><strong>Places Explored:</strong> ${visited.length}</span>
        <span><strong>Time:</strong> ${executionTime}s</span>
        <span style="color: #FF9800;">💡 Try adding more roads to connect the places</span>
      </div>
    `;
  }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
  const canvas = document.getElementById('graph-canvas');
  
  // Add event listeners
  canvas.addEventListener('click', handleCanvasClick);
  canvas.addEventListener('mousedown', handleMouseDown);
  canvas.addEventListener('mousemove', handleMouseMove);
  canvas.addEventListener('mouseup', handleMouseUp);
  canvas.addEventListener('contextmenu', handleContextMenu);
  
  // Global mouse up to handle road drawing outside canvas
  document.addEventListener('mouseup', handleMouseUp);
  
  // Set default tool
  setGraphTool('node');
  
  // Initialize weight mode
  toggleWeightMode();
  
  // Initialize stats
  updateGraphStats();
});