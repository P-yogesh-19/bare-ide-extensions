function fmtPct(used, max) {
  if (!max || used == null) return 0;
  return Math.min(100, Math.round((used / max) * 100));
}

export function renderPanel(container, ctx) {
  container.innerHTML = `
    <div class="mem-panel">
      <h3>Memory &amp; Flash Visualizer</h3>
      <div class="mem-row">
        <div class="mem-label"><span>Flash</span><span id="mem-flash-text">0 / 0 B (0%)</span></div>
        <div class="mem-bar"><div id="mem-flash-fill" class="mem-fill"></div></div>
      </div>
      <div class="mem-row">
        <div class="mem-label"><span>SRAM</span><span id="mem-ram-text">0 / 0 B (0%)</span></div>
        <div class="mem-bar"><div id="mem-ram-fill" class="mem-fill ram"></div></div>
      </div>
      <p id="mem-status" class="mem-status">Compile a sketch to view memory usage.</p>
    </div>
  `;

  const flashText = container.querySelector('#mem-flash-text');
  const flashFill = container.querySelector('#mem-flash-fill');
  const ramText = container.querySelector('#mem-ram-text');
  const ramFill = container.querySelector('#mem-ram-fill');
  const statusEl = container.querySelector('#mem-status');

  const offCompile = ctx.onCompileDone((res) => {
    const fPct = fmtPct(res.flashUsedBytes, res.flashMaxBytes);
    const rPct = fmtPct(res.ramUsedBytes, res.ramMaxBytes);
    if (flashText) flashText.textContent = `${res.flashUsedBytes ?? 0} / ${res.flashMaxBytes ?? 0} B (${fPct}%)`;
    if (ramText) ramText.textContent = `${res.ramUsedBytes ?? 0} / ${res.ramMaxBytes ?? 0} B (${rPct}%)`;
    if (flashFill) flashFill.style.width = `${fPct}%`;
    if (ramFill) ramFill.style.width = `${rPct}%`;
    if (statusEl) {
      statusEl.textContent = fPct >= 85 || rPct >= 85
        ? 'Warning: memory usage above 85%!'
        : `Updated for ${res.fqbn}`;
    }
  });

  return () => offCompile();
}
