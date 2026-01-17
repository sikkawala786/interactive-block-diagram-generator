/*******************************
 BASIC DIAGRAM GENERATION
********************************/

function generateDiagram() {

     const text = document.getElementById("prompt").value.toLowerCase();
  const useBackend = document.getElementById("useBackend")?.checked;

  if (useBackend) {
    generateViaBackend(text);
  } else {
    generateViaFrontend(text);
  }
}
function generateViaFrontend() {

     const text = document.getElementById("prompt").value.toLowerCase();
  let inputs = [];
  let outputs = [];
  let control = ["Microcontroller"];
  let others = [];

  const inputKeywords = {
    camera: "Camera",
    temperature: "Temperature Sensor",
    humidity: "Humidity Sensor",
    motion: "Motion Sensor",
    gas: "Gas Sensor",
    light: "Light Sensor",
    mic: "Microphone",
    button: "Button",
    touch: "Touch Sensor"
  };

  const outputKeywords = {
    motor: "Motor",
    fan: "Motor",
    pump: "Pump",
    relay: "Relay",
    speaker: "Speaker",
    buzzer: "Buzzer",
    display: "Display",
    lcd: "LCD Display",
    led: "LED",
    heater: "Heating Element"
  };

  const peripheralKeywords = {
    wifi: "WiFi Module",
    bluetooth: "Bluetooth Module",
    cloud: "Cloud Service",
    app: "Mobile App",
    gps: "GPS Module",
    storage: "Storage"
  };

  for (let key in inputKeywords) {
    if (text.includes(key)) inputs.push(inputKeywords[key]);
  }

  for (let key in outputKeywords) {
    if (text.includes(key)) outputs.push(outputKeywords[key]);
  }

  for (let key in peripheralKeywords) {
    if (text.includes(key)) others.push(peripheralKeywords[key]);
  }

  if (text.includes("smart") || text.includes("iot")) {
    if (!others.includes("WiFi Module")) others.push("WiFi Module");
  }

  if (inputs.length === 0) inputs.push("Generic Input");
  if (outputs.length === 0) outputs.push("Generic Output");

  updateBlock("power", "Battery / Adapter");
  updateBlock("inputs", inputs.join(", "));
  updateBlock("control", control.join(", "));
  updateBlock("outputs", outputs.join(", "));
  updateBlock("others", others.join(", "));

  drawConnections();
}

function generateViaBackend(text) {
  fetch("http://localhost:3000/generate-diagram", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ prompt: text })
  })
    .then(res => res.json())
    .then(data => {
      updateBlock("power", data.power.join(", "));
      updateBlock("inputs", data.inputs.join(", "));
      updateBlock("control", data.control.join(", "));
      updateBlock("outputs", data.outputs.join(", "));
      updateBlock("others", data.others.join(", "));
      drawConnections();
    })
    .catch(() => {
      alert("Backend unavailable. Using frontend logic.");
      generateViaFrontend(text);
    });
}


function updateBlock(id, content) {
  document.querySelector(`#${id} .block-content`).innerText = content;
}

/*******************************
 CONNECTIONS
********************************/

function drawConnections() {
  const svg = document.getElementById("connections");
  svg.innerHTML = "";

  connectBlocks("power", "control");
  connectBlocks("inputs", "control");
  connectBlocks("control", "outputs");
  connectBlocks("control", "others");
}

function connectBlocks(fromId, toId) {
  const from = document.getElementById(fromId);
  const to = document.getElementById(toId);
  const svg = document.getElementById("connections");
  const diagram = document.getElementById("diagram");

  if (!from || !to) return;

  const fromRect = from.getBoundingClientRect();
  const toRect = to.getBoundingClientRect();
  const diagramRect = diagram.getBoundingClientRect();

  const x1 = fromRect.right - diagramRect.left;
  const y1 = fromRect.top + fromRect.height / 2 - diagramRect.top;
  const x2 = toRect.left - diagramRect.left;
  const y2 = toRect.top + toRect.height / 2 - diagramRect.top;

  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  line.setAttribute("x1", x1);
  line.setAttribute("y1", y1);
  line.setAttribute("x2", x2);
  line.setAttribute("y2", y2);
  line.setAttribute("stroke", "#000");
  line.setAttribute("stroke-width", "2");

  svg.appendChild(line);
}



/*******************************
 DRAG & DROP
********************************/

let selectedBlock = null;
let offsetX = 0;
let offsetY = 0;

document.addEventListener("mousedown", (e) => {
  const block = e.target.closest(".block");
  if (!block) return;

  selectedBlock = block;
  offsetX = e.clientX - block.offsetLeft;
  offsetY = e.clientY - block.offsetTop;
  block.style.zIndex = 1000;
});

document.addEventListener("mousemove", (e) => {
  if (!selectedBlock) return;

  selectedBlock.style.left = (e.clientX - offsetX) + "px";
  selectedBlock.style.top = (e.clientY - offsetY) + "px";
  drawConnections();
});

document.addEventListener("mouseup", () => {
  if (selectedBlock) selectedBlock.style.zIndex = 1;
  selectedBlock = null;
});

/*******************************
 SAVE / LOAD
********************************/

function saveDiagram() {
  const name = prompt("Enter diagram name:");
  if (!name) return;

  const blocks = document.querySelectorAll(".block");
  let blockData = [];

  blocks.forEach(block => {
    const annotations = [];
    block.querySelectorAll(".annotation").forEach(a => {
      annotations.push(a.innerText);
    });

    blockData.push({
      id: block.id,
      content: block.querySelector(".block-content").innerText,
      x: block.style.left,
      y: block.style.top,
      annotations: annotations
    });
  });

  const diagram = {
    id: "diagram_" + Date.now(),
    name,
    date: new Date().toLocaleString(),
    blocks: blockData
  };

  let diagrams = JSON.parse(localStorage.getItem("savedDiagrams")) || [];
  diagrams.push(diagram);

  localStorage.setItem("savedDiagrams", JSON.stringify(diagrams));
  alert("Diagram saved!");
}



/*******************************
 EXPORT JSON
********************************/

function exportJSON() {
  const blocks = document.querySelectorAll(".block");
  let data = [];

  blocks.forEach(block => {
    data.push({
      id: block.id,
      content: block.querySelector(".block-content").innerText,
      x: block.style.left,
      y: block.style.top
    });
  });

  downloadFile(JSON.stringify(data, null, 2), "diagram.json");
}



function downloadFile(data, filename) {
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}



/*******************************
 ANNOTATIONS
********************************/

document.addEventListener("dblclick", (e) => {
  const block = e.target.closest(".block");
  if (!block) return;

  const comment = prompt("Add annotation:");
  if (!comment) return;

  const note = document.createElement("div");
  note.className = "annotation";
  note.innerText = comment;

  block.appendChild(note);
});


function loadDiagramById(id) {
  const diagrams = JSON.parse(localStorage.getItem("savedDiagrams")) || [];
  const diagram = diagrams.find(d => d.id === id);
  if (!diagram) return;

  diagram.blocks.forEach(item => {
    const block = document.getElementById(item.id);
    block.querySelector(".block-content").innerText = item.content;
    block.style.left = item.x;
    block.style.top = item.y;

    // Remove old annotations
    block.querySelectorAll(".annotation").forEach(a => a.remove());

    // Restore annotations
    if (item.annotations) {
      item.annotations.forEach(text => {
        const note = document.createElement("div");
        note.className = "annotation";
        note.innerText = text;
        block.appendChild(note);
      });
    }
  });

  drawConnections();
}


window.onload = () => {
  const params = new URLSearchParams(window.location.search);
  const diagramId = params.get("diagramId");
  if (diagramId) loadDiagramById(diagramId);
  drawConnections();
};
