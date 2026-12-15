export function modbusCrc16(bytes) {
  let crc = 0xffff;
  for (const b of bytes) {
    crc ^= b & 0xff;
    for (let i = 0; i < 8; i++) {
      crc = (crc & 1) ? ((crc >> 1) ^ 0xa001) : (crc >> 1);
    }
  }
  return crc & 0xffff;
}

export function parseHexBytes(input) {
  return input
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((tok) => Number.parseInt(tok.replace(/^0x/i, ''), 16))
    .filter((n) => Number.isInteger(n) && n >= 0 && n <= 255);
}

export function renderPanel(container, ctx) {
  container.innerHTML = `
    <div class="crc-panel">
      <h3>Serial Packet &amp; CRC Helper</h3>
      <input id="crc-input" type="text" value="01 03 00 00 00 02" placeholder="Hex bytes e.g. 01 03 00 00" />
      <div id="crc-out" class="crc-out"></div>
      <button id="crc-copy" type="button">Copy C Array</button>
    </div>
  `;

  const input = container.querySelector('#crc-input');
  const out = container.querySelector('#crc-out');
  const copyBtn = container.querySelector('#crc-copy');

  const update = () => {
    const bytes = parseHexBytes(input?.value ?? '');
    const crc = modbusCrc16(bytes);
    if (out) {
      out.textContent = `Bytes: ${bytes.length} | Modbus CRC-16: 0x${crc.toString(16).toUpperCase().padStart(4, '0')}`;
    }
  };

  input?.addEventListener('input', update);
  copyBtn?.addEventListener('click', () => {
    const bytes = parseHexBytes(input?.value ?? '');
    const hexList = bytes.map((b) => `0x${b.toString(16).toUpperCase().padStart(2, '0')}`).join(', ');
    ctx.copyToClipboard(`const uint8_t packet[] = { ${hexList} };`);
    ctx.showNotification('Copied C packet array', 'info');
  });

  update();
}
