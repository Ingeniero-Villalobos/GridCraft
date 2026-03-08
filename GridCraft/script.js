// State
let currentDevice = 'desktop';
const layouts = {
  mobile: {
    columns: [{ value: 1, unit: 'fr' }],
    rows: [{ value: 1, unit: 'fr' }, { value: 1, unit: 'fr' }],
    columnGap: 8,
    rowGap: 8,
    areas: [['.'], ['.']]
  },
  tablet: {
    columns: [{ value: 1, unit: 'fr' }, { value: 1, unit: 'fr' }],
    rows: [{ value: 1, unit: 'fr' }, { value: 1, unit: 'fr' }],
    columnGap: 12,
    rowGap: 12,
    areas: [['.', '.'], ['.', '.']]
  },
  desktop: {
    columns: [{ value: 1, unit: 'fr' }, { value: 1, unit: 'fr' }, { value: 1, unit: 'fr' }],
    rows: [{ value: 1, unit: 'fr' }, { value: 1, unit: 'fr' }],
    columnGap: 16,
    rowGap: 16,
    areas: [['.', '.', '.'], ['.', '.', '.']]
  }
};

let itemStyles = {
  bg: '#e2e8f0',
  border: '#cbd5e1',
  padding: 20,
  borderWidth: 1
};

// DOM Elements
const colCountEl = document.getElementById('col-count');
const rowCountEl = document.getElementById('row-count');
const columnsContainer = document.getElementById('columns-container');
const rowsContainer = document.getElementById('rows-container');
const colGapInput = document.getElementById('col-gap');
const rowGapInput = document.getElementById('row-gap');
const colGapVal = document.getElementById('col-gap-val');
const rowGapVal = document.getElementById('row-gap-val');
const gridPreview = document.getElementById('grid-preview');
const cssOutput = document.getElementById('css-output');
const htmlOutput = document.getElementById('html-output');
const copyBtn = document.getElementById('copy-btn');
const copyText = document.getElementById('copy-text');
const resetBtn = document.getElementById('reset-btn');

// Style Inputs
const itemBgInput = document.getElementById('item-bg');
const itemBorderInput = document.getElementById('item-border');
const itemPaddingInput = document.getElementById('item-padding');
const itemPaddingVal = document.getElementById('item-padding-val');
const itemBorderWidthInput = document.getElementById('item-border-width');
const itemBorderWidthVal = document.getElementById('item-border-width-val');

// Device Buttons
const deviceBtns = {
  mobile: document.getElementById('device-mobile'),
  tablet: document.getElementById('device-tablet'),
  desktop: document.getElementById('device-desktop')
};

function updateUI() {
  const layout = layouts[currentDevice];
  
  colCountEl.textContent = layout.columns.length.toString();
  rowCountEl.textContent = layout.rows.length.toString();
  
  renderTracks('col', layout.columns, columnsContainer);
  renderTracks('row', layout.rows, rowsContainer);
  
  colGapVal.textContent = `${layout.columnGap}px`;
  rowGapVal.textContent = `${layout.rowGap}px`;
  colGapInput.value = layout.columnGap;
  rowGapInput.value = layout.rowGap;
  
  itemPaddingVal.textContent = `${itemStyles.padding}px`;
  itemBorderWidthVal.textContent = `${itemStyles.borderWidth}px`;
  
  updateDeviceButtons();
  renderGrid();
  generateCode();
  
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function updateDeviceButtons() {
  Object.entries(deviceBtns).forEach(([device, btn]) => {
    if (device === currentDevice) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

function renderTracks(type, tracks, container) {
  container.innerHTML = '';
  tracks.forEach((track, i) => {
    const div = document.createElement('div');
    div.className = 'track-item';
    
    const input = document.createElement('input');
    input.type = 'number';
    input.value = track.value.toString();
    input.className = 'track-input';
    input.onchange = (e) => {
      track.value = Math.max(0, Number(e.target.value));
      updateUI();
    };
    
    const select = document.createElement('select');
    select.className = 'track-select';
    ['fr', 'px', '%'].forEach(unit => {
      const option = document.createElement('option');
      option.value = unit;
      option.textContent = unit;
      if (unit === track.unit) option.selected = true;
      select.appendChild(option);
    });
    select.onchange = (e) => {
      track.unit = e.target.value;
      updateUI();
    };
    
    div.appendChild(input);
    div.appendChild(select);
    container.appendChild(div);
  });
}

let isSelecting = false;
let hasActiveSelection = false;
let selectionStart = null;
let selectionEnd = null;

function renderGrid() {
  const layout = layouts[currentDevice];
  
  const mergeBtn = document.getElementById('merge-btn');
  if (hasActiveSelection) {
    mergeBtn.classList.add('visible');
  } else {
    mergeBtn.classList.remove('visible');
  }

  const maxWidth = currentDevice === 'mobile' ? '375px' : currentDevice === 'tablet' ? '768px' : '100%';
  gridPreview.style.maxWidth = maxWidth;
  
  gridPreview.style.display = 'grid';
  gridPreview.style.gridTemplateColumns = layout.columns.map(c => `${c.value}${c.unit}`).join(' ');
  gridPreview.style.gridTemplateRows = layout.rows.map(r => `${r.value}${r.unit}`).join(' ');
  gridPreview.style.gridTemplateAreas = layout.areas.map(row => `"${row.join(' ')}"`).join(' ');
  gridPreview.style.columnGap = `${layout.columnGap}px`;
  gridPreview.style.rowGap = `${layout.rowGap}px`;
  
  gridPreview.innerHTML = '';
  
  const areaLabels = new Set();

  layout.areas.forEach((row, rIdx) => {
    row.forEach((area, cIdx) => {
      const cell = document.createElement('div');
      
      const isInSelection = (isSelecting || hasActiveSelection) && selectionStart && selectionEnd && 
        rIdx >= Math.min(selectionStart.r, selectionEnd.r) &&
        rIdx <= Math.max(selectionStart.r, selectionEnd.r) &&
        cIdx >= Math.min(selectionStart.c, selectionEnd.c) &&
        cIdx <= Math.max(selectionStart.c, selectionEnd.c);

      const isMerged = area !== '.';
      
      cell.className = `grid-cell animate-fade-in ${isInSelection ? 'selected' : isMerged ? 'merged' : 'empty'}`;
      
      if (isMerged && !isInSelection) {
        cell.style.backgroundColor = itemStyles.bg;
        cell.style.borderColor = itemStyles.border;
        cell.style.borderWidth = `${itemStyles.borderWidth}px`;
        cell.style.gridArea = area;
        
        if (areaLabels.has(area)) {
          cell.style.display = 'none';
          return;
        }
        areaLabels.add(area);
      } else {
        cell.style.gridRow = rIdx + 1;
        cell.style.gridColumn = cIdx + 1;
      }

      cell.onmousedown = (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        isSelecting = true;
        hasActiveSelection = false;
        selectionStart = { r: rIdx, c: cIdx };
        selectionEnd = { r: rIdx, c: cIdx };
        renderGrid();
      };

      cell.onmouseenter = () => {
        if (isSelecting) {
          selectionEnd = { r: rIdx, c: cIdx };
          renderGrid();
        }
      };

      const input = document.createElement('input');
      input.type = 'text';
      input.value = area === '.' ? '' : area;
      input.placeholder = isMerged ? area : 'area';
      input.className = `grid-cell-input ${isMerged ? 'merged' : 'unmerged'}`;
      
      input.oninput = (e) => {
        const newVal = e.target.value || '.';
        if (isMerged) {
          layout.areas = layout.areas.map(r => r.map(a => a === area ? newVal : a));
        } else {
          layout.areas[rIdx][cIdx] = newVal;
        }
        generateCode();
      };

      if (isMerged) {
        const splitBtn = document.createElement('button');
        splitBtn.className = 'btn-split';
        splitBtn.innerHTML = '<i data-lucide="x"></i>';
        splitBtn.onclick = (e) => {
          e.stopPropagation();
          layout.areas = layout.areas.map(r => r.map(a => a === area ? '.' : a));
          updateUI();
        };
        cell.appendChild(splitBtn);
      }
      
      const span = document.createElement('span');
      span.className = 'grid-cell-label';
      span.textContent = isMerged ? area : `${rIdx + 1}:${cIdx + 1}`;
      
      cell.appendChild(input);
      cell.appendChild(span);
      gridPreview.appendChild(cell);
    });
  });

  if (!window.hasGlobalMouseUp) {
    window.addEventListener('mouseup', (e) => {
      if (isSelecting) {
        isSelecting = false;
        hasActiveSelection = true;
        renderGrid();
      } else if (!e.target.closest('#grid-preview') && !e.target.closest('#merge-btn')) {
        hasActiveSelection = false;
        selectionStart = null;
        selectionEnd = null;
        renderGrid();
      }
    });
    window.hasGlobalMouseUp = true;
  }
}

function finalizeSelection() {
  if (!selectionStart || !selectionEnd) return;
  
  const layout = layouts[currentDevice];
  const rMin = Math.min(selectionStart.r, selectionEnd.r);
  const rMax = Math.max(selectionStart.r, selectionEnd.r);
  const cMin = Math.min(selectionStart.c, selectionEnd.c);
  const cMax = Math.max(selectionStart.c, selectionEnd.c);

  const areaName = `area-${Math.floor(Math.random() * 1000)}`;
  
  for (let r = rMin; r <= rMax; r++) {
    for (let c = cMin; c <= cMax; c++) {
      layout.areas[r][c] = areaName;
    }
  }
  
  hasActiveSelection = false;
  selectionStart = null;
  selectionEnd = null;
  updateUI();
}

function generateCode() {
  const uniqueAreas = Array.from(new Set(Object.values(layouts).flatMap(l => l.areas.flat()))).filter(a => a !== '.');
  
  const generateDeviceCSS = (layout) => {
    const colTemplate = layout.columns.map(c => `${c.value}${c.unit}`).join(' ');
    const rowTemplate = layout.rows.map(r => `${r.value}${r.unit}`).join(' ');
    const areasTemplate = layout.areas.map(row => `    "${row.join(' ')}"`).join('\n');
    return `  grid-template-columns: ${colTemplate};
  grid-template-rows: ${rowTemplate};
  grid-template-areas:
${areasTemplate};
  column-gap: ${layout.columnGap}px;
  row-gap: ${layout.rowGap}px;`;
  };

  const css = `.grid-container {
  display: grid;
${generateDeviceCSS(layouts.desktop)}
}

/* Tablet */
@media (max-width: 1024px) {
  .grid-container {
${generateDeviceCSS(layouts.tablet)}
  }
}

/* Mobile */
@media (max-width: 640px) {
  .grid-container {
${generateDeviceCSS(layouts.mobile)}
  }
}

.grid-item {
  background-color: ${itemStyles.bg};
  border: ${itemStyles.borderWidth}px solid ${itemStyles.border};
  padding: ${itemStyles.padding}px;
  text-align: center;
}

${uniqueAreas.map(area => `.${area} { grid-area: ${area}; }`).join('\n')}`;

  cssOutput.textContent = css;

  let html = '<div class="grid-container">\n';
  if (uniqueAreas.length > 0) {
    uniqueAreas.forEach(area => {
      html += `  <div class="grid-item ${area}">${area}</div>\n`;
    });
  } else {
    const maxItems = Math.max(...Object.values(layouts).map(l => l.columns.length * l.rows.length));
    for (let i = 1; i <= maxItems; i++) {
      html += `  <div class="grid-item">${i}</div>\n`;
    }
  }
  html += '</div>';
  htmlOutput.textContent = html;
}

// Event Listeners
document.getElementById('merge-btn').onclick = () => {
  finalizeSelection();
};

document.getElementById('clear-areas').onclick = () => {
  const layout = layouts[currentDevice];
  layout.areas = layout.areas.map(row => row.map(() => '.'));
  updateUI();
};

document.getElementById('add-col').onclick = () => {
  const layout = layouts[currentDevice];
  layout.columns.push({ value: 1, unit: 'fr' });
  layout.areas.forEach(row => row.push('.'));
  updateUI();
};

document.getElementById('remove-col').onclick = () => {
  const layout = layouts[currentDevice];
  if (layout.columns.length > 1) {
    layout.columns.pop();
    layout.areas.forEach(row => row.pop());
    updateUI();
  }
};

document.getElementById('add-row').onclick = () => {
  const layout = layouts[currentDevice];
  layout.rows.push({ value: 1, unit: 'fr' });
  layout.areas.push(Array(layout.columns.length).fill('.'));
  updateUI();
};

document.getElementById('remove-row').onclick = () => {
  const layout = layouts[currentDevice];
  if (layout.rows.length > 1) {
    layout.rows.pop();
    layout.areas.pop();
    updateUI();
  }
};

colGapInput.oninput = (e) => {
  layouts[currentDevice].columnGap = Number(e.target.value);
  updateUI();
};

rowGapInput.oninput = (e) => {
  layouts[currentDevice].rowGap = Number(e.target.value);
  updateUI();
};

itemBgInput.oninput = (e) => {
  itemStyles.bg = e.target.value;
  updateUI();
};
itemBorderInput.oninput = (e) => {
  itemStyles.border = e.target.value;
  updateUI();
};
itemPaddingInput.oninput = (e) => {
  itemStyles.padding = Number(e.target.value);
  updateUI();
};
itemBorderWidthInput.oninput = (e) => {
  itemStyles.borderWidth = Number(e.target.value);
  updateUI();
};

Object.entries(deviceBtns).forEach(([device, btn]) => {
  btn.onclick = () => {
    currentDevice = device;
    updateUI();
  };
});

resetBtn.onclick = () => {
  location.reload();
};

copyBtn.onclick = () => {
  const fullCode = `/* CSS */\n${cssOutput.textContent}\n\n<!-- HTML -->\n${htmlOutput.textContent}`;
  navigator.clipboard.writeText(fullCode);
  copyText.textContent = 'Copied!';
  setTimeout(() => copyText.textContent = 'Copy Code', 2000);
};

window.onkeydown = (e) => {
  if (e.target instanceof HTMLInputElement) return;
  if (e.altKey) {
    switch (e.key.toLowerCase()) {
      case 'c':
        e.preventDefault();
        if (e.shiftKey) document.getElementById('remove-col').click();
        else document.getElementById('add-col').click();
        break;
      case 'r':
        e.preventDefault();
        if (e.shiftKey) document.getElementById('remove-row').click();
        else document.getElementById('add-row').click();
        break;
      case 's':
        e.preventDefault();
        copyBtn.click();
        break;
    }
  }
};

// Initialize
updateUI();
