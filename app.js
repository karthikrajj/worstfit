/* ═══════════════════════════════════════════════════════════════
   Memory Management Simulator — Worst Fit Allocation
   CRT Terminal / Retro-Industrial Engine
   ═══════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  // ─── State ───
  let memoryBlocks = [];
  let processes = [];
  let initialized = false;

  // ─── DOM ───
  const $ = id => document.getElementById(id);
  const elProcessId       = $('processId');
  const elProcessSize     = $('processSize');
  const elMemoryBlocks    = $('memoryBlocks');
  const elPartitionType   = $('partitionType');
  const elBtnAllocate     = $('btnAllocate');
  const elBtnNext         = $('btnNext');
  const elBtnReset        = $('btnReset');
  const elMemoryContainer = $('memoryContainer');
  const elEmptyState      = $('emptyState');
  const elLogContainer    = $('logContainer');
  const elProcessTableBody = $('processTableBody');
  const elFragSummary     = $('fragSummary');
  const elBgParticles     = $('bgParticles');
  const elHexRuler        = $('hexRuler');
  const elStatTotal       = $('statTotal');
  const elStatFree        = $('statFree');
  const elStatUsed        = $('statUsed');
  const elStatProcs       = $('statProcs');

  // ─── Init ───
  createParticles();
  renderHexRuler();
  elBtnAllocate.addEventListener('click', handleAllocate);
  elBtnNext.addEventListener('click', handleNext);
  elBtnReset.addEventListener('click', handleReset);

  // ═══════════════════════════════════════════════════════════════
  // Background Particles
  // ═══════════════════════════════════════════════════════════════
  function createParticles() {
    const colors = ['#00ff9f', '#00d4ff', '#ffb800', '#ff3c5a'];
    for (let i = 0; i < 25; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const size = Math.random() * 3 + 1.5;
      const color = colors[Math.floor(Math.random() * colors.length)];
      p.style.cssText = `
        width: ${size}px; height: ${size}px;
        background: ${color};
        left: ${Math.random() * 100}%;
        animation-duration: ${Math.random() * 25 + 18}s;
        animation-delay: ${Math.random() * 15}s;
      `;
      elBgParticles.appendChild(p);
    }
  }

  // ═══════════════════════════════════════════════════════════════
  // Hex Address Ruler
  // ═══════════════════════════════════════════════════════════════
  function renderHexRuler() {
    const addrs = ['0x0000', '0x1000', '0x2000', '0x4000', '0x8000', '0xA000', '0xC000', '0xFFFF'];
    elHexRuler.innerHTML = addrs.map(a => `<span>${a}</span>`).join('');
  }

  // ═══════════════════════════════════════════════════════════════
  // Stats Bar
  // ═══════════════════════════════════════════════════════════════
  function updateStats() {
    if (!initialized) {
      elStatTotal.textContent = '— KB';
      elStatFree.textContent = '— KB';
      elStatUsed.textContent = '— KB';
      elStatProcs.textContent = '0';
      return;
    }
    const total = memoryBlocks.reduce((s, b) => s + b.originalSize, 0);
    const free = memoryBlocks.filter(b => b.status === 'free').reduce((s, b) => s + b.size, 0);
    const used = total - free;
    const numProcs = processes.filter(p => p.status === 'allocated').length;

    elStatTotal.textContent = total + ' KB';
    elStatFree.textContent = free + ' KB';
    elStatUsed.textContent = used + ' KB';
    elStatProcs.textContent = numProcs;
  }

  // ═══════════════════════════════════════════════════════════════
  // Toast
  // ═══════════════════════════════════════════════════════════════
  function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  // ═══════════════════════════════════════════════════════════════
  // Validation
  // ═══════════════════════════════════════════════════════════════
  function validate() {
    const pid = elProcessId.value.trim();
    const psize = parseInt(elProcessSize.value, 10);
    const blocksRaw = elMemoryBlocks.value.trim();

    if (!pid) { showToast('ERR: Process ID required.', 'error'); return null; }
    if (isNaN(psize) || psize <= 0) { showToast('ERR: Invalid process size.', 'error'); return null; }

    if (!initialized) {
      if (!blocksRaw) { showToast('ERR: Memory block sizes required.', 'error'); return null; }
      const sizes = blocksRaw.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n) && n > 0);
      if (sizes.length < 4) { showToast('ERR: Minimum 4 valid block sizes.', 'error'); return null; }
      return { pid, psize, sizes };
    }

    if (processes.some(p => p.id === pid)) {
      showToast(`ERR: PID ${pid} already exists.`, 'error');
      return null;
    }

    return { pid, psize, sizes: null };
  }

  // ═══════════════════════════════════════════════════════════════
  // Init Memory
  // ═══════════════════════════════════════════════════════════════
  function initMemory(sizes) {
    memoryBlocks = sizes.map(size => ({
      size,
      originalSize: size,
      processId: null,
      status: 'free',
      internalFrag: 0,
    }));
    initialized = true;
    elMemoryBlocks.disabled = true;
    elPartitionType.disabled = true;
  }

  // ═══════════════════════════════════════════════════════════════
  // Worst Fit Allocation
  // ═══════════════════════════════════════════════════════════════
  function allocateWorstFit(pid, psize) {
    const partitionType = elPartitionType.value;

    let worstIdx = -1;
    let worstLeftover = -1;

    for (let i = 0; i < memoryBlocks.length; i++) {
      const block = memoryBlocks[i];
      if (block.status !== 'free') continue;
      if (block.size < psize) continue;
      const leftover = block.size - psize;
      if (leftover > worstLeftover) {
        worstLeftover = leftover;
        worstIdx = i;
      }
    }

    if (worstIdx === -1) {
      processes.push({ id: pid, size: psize, blockIndex: '-', status: 'failed' });
      addLog(`[FAIL] ${pid} (${psize} KB) — no suitable block found`, 'error');
      showToast(`FAIL: allocation denied for ${pid}`, 'error');
      return false;
    }

    const block = memoryBlocks[worstIdx];

    if (partitionType === 'fixed') {
      block.processId = pid;
      block.status = 'allocated';
      block.internalFrag = block.size - psize;

      processes.push({ id: pid, size: psize, blockIndex: worstIdx, status: 'allocated' });
      addLog(`[OK] ${pid} (${psize} KB) → Block #${worstIdx} (${block.originalSize} KB) [WORST-FIT]`, 'success');

      if (block.internalFrag > 0) {
        addLog(`[WARN] Internal frag Block #${worstIdx}: ${block.internalFrag} KB wasted`, 'info');
      }

      showToast(`OK: ${pid} allocated to Block #${worstIdx}`, 'success');
      return true;
    }

    if (partitionType === 'variable') {
      const remaining = block.size - psize;

      block.processId = pid;
      block.status = 'allocated';
      block.size = psize;
      block.internalFrag = 0;

      if (remaining > 0) {
        memoryBlocks.splice(worstIdx + 1, 0, {
          size: remaining,
          originalSize: remaining,
          processId: null,
          status: 'free',
          internalFrag: 0,
        });
      }

      processes.push({ id: pid, size: psize, blockIndex: worstIdx, status: 'allocated' });
      addLog(`[OK] ${pid} (${psize} KB) → Block #${worstIdx} [WORST-FIT]`, 'success');

      if (remaining > 0) {
        addLog(`[SPLIT] ${psize} KB used, ${remaining} KB free remainder`, 'info');
      }

      showToast(`OK: ${pid} allocated to Block #${worstIdx}`, 'success');
      return true;
    }

    return false;
  }

  // ═══════════════════════════════════════════════════════════════
  // Handlers
  // ═══════════════════════════════════════════════════════════════
  function handleAllocate() {
    const data = validate();
    if (!data) return;
    if (!initialized) initMemory(data.sizes);
    allocateWorstFit(data.pid, data.psize);
    render();
  }

  function handleNext() {
    if (!initialized) { showToast('ERR: Allocate first.', 'error'); return; }
    elProcessId.value = '';
    elProcessSize.value = '';
    elProcessId.focus();
    showToast('> ready for next request_', 'info');
  }

  function handleReset() {
    memoryBlocks = [];
    processes = [];
    initialized = false;

    elProcessId.value = '';
    elProcessSize.value = '';
    elMemoryBlocks.value = '';
    elMemoryBlocks.disabled = false;
    elPartitionType.disabled = false;

    elMemoryContainer.innerHTML = '';
    elMemoryContainer.appendChild(elEmptyState);
    elEmptyState.style.display = 'flex';

    elLogContainer.innerHTML = '<div class="log-empty">> no allocations logged_</div>';
    elProcessTableBody.innerHTML = '';
    elFragSummary.innerHTML = '<p class="frag-empty">> no fragmentation data_</p>';

    updateStats();
    showToast('> system reset_', 'info');
  }

  // ═══════════════════════════════════════════════════════════════
  // Rendering
  // ═══════════════════════════════════════════════════════════════
  function render() {
    renderMemoryBlocks();
    renderProcessTable();
    renderFragSummary();
    updateStats();
  }

  function toHex(n) {
    return '0x' + n.toString(16).toUpperCase().padStart(4, '0');
  }

  function renderMemoryBlocks() {
    elEmptyState.style.display = 'none';

    const children = Array.from(elMemoryContainer.children);
    children.forEach(c => { if (c !== elEmptyState) c.remove(); });

    const maxSize = Math.max(...memoryBlocks.map(b => b.originalSize), ...memoryBlocks.map(b => b.size));
    const partitionType = elPartitionType.value;

    let addrOffset = 0;

    memoryBlocks.forEach((block, idx) => {
      if (block.status === 'allocated' && partitionType === 'fixed' && block.internalFrag > 0) {
        const usedSize = block.size - block.internalFrag;
        const allocEl = createBlockElement(idx, usedSize, maxSize, 'allocated', block.processId, usedSize, addrOffset);
        allocEl.style.animationDelay = `${idx * 0.07}s`;
        elMemoryContainer.appendChild(allocEl);

        const fragEl = createBlockElement('', block.internalFrag, maxSize, 'internal-frag', null, block.internalFrag, addrOffset + usedSize);
        fragEl.style.animationDelay = `${idx * 0.07 + 0.035}s`;
        fragEl.querySelector('.block-index').textContent = '';
        fragEl.querySelector('.block-label').innerHTML = `<span style="color:var(--amber)">FRAG ${block.internalFrag} KB</span>`;
        elMemoryContainer.appendChild(fragEl);

      } else {
        const type = block.status === 'free' ? 'free' : 'allocated';
        const el = createBlockElement(idx, block.size, maxSize, type, block.processId, block.size, addrOffset);
        el.style.animationDelay = `${idx * 0.07}s`;
        elMemoryContainer.appendChild(el);
      }

      addrOffset += block.originalSize || block.size;
    });

    // External frag markers (variable partitioning)
    if (partitionType === 'variable') {
      const failedProcesses = processes.filter(p => p.status === 'failed');
      if (failedProcesses.length > 0) {
        const minFailed = Math.min(...failedProcesses.map(p => p.size));
        const updatedChildren = Array.from(elMemoryContainer.children);
        updatedChildren.forEach(child => {
          if (child === elEmptyState) return;
          if (child.dataset.type === 'free') {
            const blockSize = parseInt(child.dataset.size, 10);
            if (blockSize < minFailed) {
              child.className = 'mem-block type-external-frag';
              const label = child.querySelector('.block-label');
              label.innerHTML = `<span style="color:var(--red)">EXT.FRAG ${blockSize} KB</span>`;
              const fill = child.querySelector('.block-fill');
              fill.style.background = 'repeating-linear-gradient(-45deg, rgba(255,60,90,0.08), rgba(255,60,90,0.08) 4px, rgba(255,60,90,0.16) 4px, rgba(255,60,90,0.16) 8px)';
              fill.style.borderRight = '1px solid var(--red)';
            }
          }
        });
      }
    }
  }

  function createBlockElement(index, size, maxSize, type, processId, displaySize, addrOffset) {
    const el = document.createElement('div');
    el.className = `mem-block type-${type}`;
    el.dataset.type = type;
    el.dataset.size = size;

    const widthPct = Math.max((size / maxSize) * 100, 10);

    const hexAddr = toHex(addrOffset || 0);

    const labelText = type === 'allocated'
      ? `${processId} — ${displaySize} KB`
      : type === 'free'
        ? `FREE ${displaySize} KB`
        : `FRAG ${displaySize} KB`;

    el.innerHTML = `
      <span class="block-index">${index !== '' ? hexAddr : ''}</span>
      <div class="block-bar">
        <div class="block-fill" style="width: ${widthPct}%"></div>
      </div>
      <span class="block-label">${labelText}</span>
    `;

    return el;
  }

  function renderProcessTable() {
    elProcessTableBody.innerHTML = '';

    processes.forEach(p => {
      const tr = document.createElement('tr');
      const statusClass = p.status === 'allocated' ? 'allocated' : 'failed';
      const statusText = p.status === 'allocated' ? 'ALLOC' : 'FAIL';
      tr.innerHTML = `
        <td>${p.id}</td>
        <td>${p.size} KB</td>
        <td>${p.blockIndex !== '-' ? '#' + p.blockIndex : '—'}</td>
        <td><span class="status-badge ${statusClass}">${statusText}</span></td>
      `;
      elProcessTableBody.appendChild(tr);
    });
  }

  function renderFragSummary() {
    const partitionType = elPartitionType.value;
    elFragSummary.innerHTML = '';

    if (partitionType === 'fixed') {
      const totalInternal = memoryBlocks.reduce((sum, b) => sum + (b.internalFrag || 0), 0);
      const internalBlocks = memoryBlocks.filter(b => b.internalFrag > 0);

      if (internalBlocks.length > 0) {
        const card = document.createElement('div');
        card.className = 'frag-card internal';
        card.innerHTML = `
          <div class="frag-title">Internal Fragmentation</div>
          <div class="frag-value">${totalInternal} KB</div>
          <div class="frag-detail">${internalBlocks.length} block(s) with wasted space</div>
        `;
        elFragSummary.appendChild(card);
      } else {
        elFragSummary.innerHTML = '<p class="frag-empty">> no internal fragmentation_</p>';
      }

    } else if (partitionType === 'variable') {
      const freeBlocks = memoryBlocks.filter(b => b.status === 'free');
      const totalFree = freeBlocks.reduce((sum, b) => sum + b.size, 0);
      const failedProcesses = processes.filter(p => p.status === 'failed');

      if (failedProcesses.length > 0 && freeBlocks.length > 0) {
        const card = document.createElement('div');
        card.className = 'frag-card external';
        card.innerHTML = `
          <div class="frag-title">External Fragmentation</div>
          <div class="frag-value">${totalFree} KB scattered</div>
          <div class="frag-detail">${freeBlocks.length} free block(s), none large enough</div>
        `;
        elFragSummary.appendChild(card);
      } else if (freeBlocks.length > 0) {
        const card = document.createElement('div');
        card.className = 'frag-card external';
        card.innerHTML = `
          <div class="frag-title">Free Space</div>
          <div class="frag-value">${totalFree} KB available</div>
          <div class="frag-detail">${freeBlocks.length} free block(s)</div>
        `;
        elFragSummary.appendChild(card);
      } else {
        elFragSummary.innerHTML = '<p class="frag-empty">> all memory allocated_</p>';
      }
    }
  }

  // ═══════════════════════════════════════════════════════════════
  // Log
  // ═══════════════════════════════════════════════════════════════
  function addLog(message, type = 'info') {
    const empty = elLogContainer.querySelector('.log-empty');
    if (empty) empty.remove();

    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.textContent = message;
    elLogContainer.prepend(entry);
  }

})();
