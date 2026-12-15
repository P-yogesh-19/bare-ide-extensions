/**
 * Bare-IDE Extension Entry Point
 * @param {import('../../sdk/types').BareExtensionContext} ctx
 */
export function activate(ctx) {
  ctx.showNotification(`${ctx.extensionId} activated`, 'info');
}

/**
 * Render your custom side/editor panel UI
 * @param {HTMLElement} container
 * @param {import('../../sdk/types').BareExtensionContext} ctx
 */
export function renderPanel(container, ctx) {
  const board = ctx.getSelectedBoard();

  container.innerHTML = `
    <div class="bare-ext-panel">
      <h3 class="bare-ext-title">Hello Bare-IDE Extension</h3>
      <p class="bare-ext-meta">Active Board: <strong id="bare-board-name">${board ? board.name : 'None selected'}</strong></p>
      <p class="bare-ext-meta">Last Build: <span id="bare-last-build">Waiting for compile...</span></p>
      <button type="button" class="bare-ext-btn" id="bare-copy-board">Copy Board FQBN</button>
    </div>
  `;

  const boardEl = container.querySelector('#bare-board-name');
  const buildEl = container.querySelector('#bare-last-build');
  const copyBtn = container.querySelector('#bare-copy-board');

  const offBoard = ctx.onBoardChanged((next) => {
    if (boardEl) boardEl.textContent = `${next.name} (${next.fqbn})`;
  });

  const offCompile = ctx.onCompileDone((res) => {
    if (buildEl) {
      buildEl.textContent = res.success
        ? `OK (${res.durationMs ?? 0} ms)`
        : 'Compile failed';
    }
  });

  copyBtn?.addEventListener('click', () => {
    const active = ctx.getSelectedBoard();
    ctx.copyToClipboard(active?.fqbn ?? 'arduino:avr:uno');
    ctx.showNotification('Copied FQBN to clipboard', 'info');
  });

  return () => {
    offBoard();
    offCompile();
  };
}

export function deactivate() {
  // Clean up background timers or listeners if needed.
}
