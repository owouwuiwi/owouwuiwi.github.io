/* Zero-dependency ISO/IEC 18004 QR Code encoder (Versions 1-10, EC Level L, Byte mode).
   Generates scannable SVG QR codes locally in the browser with zero external requests. */
(() => {
  'use strict';

  const VERSIONS = [
    null,
    { size: 21, ec: 7, blocks: [[1, 19]], align: [] },
    { size: 25, ec: 10, blocks: [[1, 34]], align: [6, 18] },
    { size: 29, ec: 15, blocks: [[1, 55]], align: [6, 22] },
    { size: 33, ec: 20, blocks: [[1, 80]], align: [6, 26] },
    { size: 37, ec: 26, blocks: [[1, 108]], align: [6, 30] },
    { size: 41, ec: 18, blocks: [[2, 68]], align: [6, 34] },
    { size: 45, ec: 20, blocks: [[2, 78]], align: [6, 22, 38] },
    { size: 49, ec: 24, blocks: [[2, 97]], align: [6, 24, 42] },
    { size: 53, ec: 30, blocks: [[2, 116]], align: [6, 26, 46] },
    { size: 57, ec: 18, blocks: [[2, 68], [2, 69]], align: [6, 28, 50] },
  ];

  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) {
    EXP[i] = x;
    EXP[i + 255] = x;
    LOG[x] = i;
    x = (x << 1) ^ (x & 128 ? 0x11d : 0);
  }

  function gfMul(a, b) {
    return a && b ? EXP[LOG[a] + LOG[b]] : 0;
  }

  function generatorPoly(degree) {
    let poly = new Uint8Array([1]);
    for (let i = 0; i < degree; i++) {
      const next = new Uint8Array(poly.length + 1);
      const root = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], root);
      }
      poly = next;
    }
    return poly;
  }

  function reedSolomon(data, ecLen) {
    const gen = generatorPoly(ecLen);
    const rem = new Uint8Array(ecLen);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      rem.copyWithin(0, 1);
      rem[ecLen - 1] = 0;
      for (let j = 0; j < ecLen; j++) {
        rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
    return rem;
  }

  function encodeData(bytes) {
    for (let v = 1; v < VERSIONS.length; v++) {
      const spec = VERSIONS[v];
      const countBits = v < 10 ? 8 : 16;
      const totalData = spec.blocks.reduce((sum, [n, k]) => sum + n * k, 0);
      if (4 + countBits + bytes.length * 8 <= totalData * 8) {
        const bits = [];
        const push = (val, len) => {
          for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
        };
        push(0b0100, 4);
        push(bytes.length, countBits);
        for (const b of bytes) push(b, 8);
        const maxBits = totalData * 8;
        push(0, Math.min(4, maxBits - bits.length));
        while (bits.length % 8 !== 0) bits.push(0);
        const codewords = new Uint8Array(totalData);
        for (let i = 0; i < bits.length / 8; i++) {
          let byte = 0;
          for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i * 8 + b];
          codewords[i] = byte;
        }
        for (let i = bits.length / 8, pad = 0; i < totalData; i++, pad ^= 1) {
          codewords[i] = pad ? 0x11 : 0xec;
        }
        return { version: v, spec, codewords };
      }
    }
    return null;
  }

  function interleave(spec, codewords) {
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    let maxDataLen = 0;
    for (const [count, len] of spec.blocks) {
      maxDataLen = Math.max(maxDataLen, len);
      for (let i = 0; i < count; i++) {
        const slice = codewords.subarray(offset, offset + len);
        offset += len;
        dataBlocks.push(slice);
        ecBlocks.push(reedSolomon(slice, spec.ec));
      }
    }
    const out = [];
    for (let i = 0; i < maxDataLen; i++) {
      for (const block of dataBlocks) if (i < block.length) out.push(block[i]);
    }
    for (let i = 0; i < spec.ec; i++) {
      for (const block of ecBlocks) out.push(block[i]);
    }
    return out;
  }

  function buildBaseMatrix(version, spec) {
    const n = spec.size;
    const grid = Array.from({ length: n }, () => new Uint8Array(n));
    const reserved = Array.from({ length: n }, () => new Uint8Array(n));
    const set = (r, c, dark) => {
      if (r < 0 || c < 0 || r >= n || c >= n) return;
      grid[r][c] = dark ? 1 : 0;
      reserved[r][c] = 1;
    };

    const finder = (top, left) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const onRing = r === 0 || r === 6 || c === 0 || c === 6;
          const inCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          set(top + r, left + c, inOuter && (onRing || inCore));
        }
      }
    };
    finder(0, 0);
    finder(0, n - 7);
    finder(n - 7, 0);

    for (let i = 8; i < n - 8; i++) {
      if (!reserved[6][i]) set(6, i, i % 2 === 0);
      if (!reserved[i][6]) set(i, 6, i % 2 === 0);
    }

    for (const r of spec.align) {
      for (const c of spec.align) {
        if (reserved[r][c]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            set(r + dr, c + dc, dark);
          }
        }
      }
    }

    // Reserve format info modules & dark module
    for (let i = 0; i < 9; i++) {
      if (!reserved[8][i]) reserved[8][i] = 1;
      if (!reserved[i][8]) reserved[i][8] = 1;
    }
    for (let i = 0; i < 8; i++) {
      reserved[8][n - 1 - i] = 1;
      reserved[n - 1 - i][8] = 1;
    }
    set(n - 8, 8, true);

    // Version info for V7+
    if (version >= 7) {
      let rem = version;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) & 1 ? 0x1f25 : 0);
      const vBits = (version << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const bit = ((vBits >>> i) & 1) === 1;
        const a = Math.floor(i / 3);
        const b = (i % 3) + n - 11;
        set(a, b, bit);
        set(b, a, bit);
      }
    }

    return { grid, reserved };
  }

  function applyFormatBits(grid, n, mask) {
    // EC Level L = 01
    const data = (0b01 << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) & 1 ? 0x537 : 0);
    const bits = ((data << 10) | rem) ^ 0x5412;
    const bit = i => ((bits >>> i) & 1);

    for (let i = 0; i <= 5; i++) grid[8][i] = bit(14 - i);
    grid[8][7] = bit(8);
    grid[8][8] = bit(7);
    grid[7][8] = bit(6);
    for (let i = 0; i <= 5; i++) grid[5 - i][8] = bit(5 - i);

    for (let i = 0; i < 7; i++) grid[n - 1 - i][8] = bit(14 - i);
    for (let i = 0; i < 8; i++) grid[8][n - 8 + i] = bit(7 - i);
  }

  const MASKS = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];

  function scorePenalty(grid, n) {
    let score = 0;
    const linePenalty = (get) => {
      for (let i = 0; i < n; i++) {
        let run = 1;
        for (let j = 1; j < n; j++) {
          if (get(i, j) === get(i, j - 1)) {
            run++;
            if (run === 5) score += 3;
            else if (run > 5) score += 1;
          } else run = 1;
        }
        for (let j = 0; j <= n - 11; j++) {
          let p1 = true, p2 = true;
          const a = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
          const b = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
          for (let k = 0; k < 11; k++) {
            const v = get(i, j + k);
            if (v !== a[k]) p1 = false;
            if (v !== b[k]) p2 = false;
          }
          if (p1 || p2) score += 40;
        }
      }
    };
    linePenalty((r, c) => grid[r][c]);
    linePenalty((c, r) => grid[r][c]);

    let darkCount = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c]) darkCount++;
        if (r < n - 1 && c < n - 1) {
          const v = grid[r][c];
          if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) score += 3;
        }
      }
    }
    const pct = (darkCount * 100) / (n * n);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  function matrix(text) {
    if (typeof text !== 'string' || !text.length) return null;
    const bytes = new TextEncoder().encode(text);
    const encoded = encodeData(bytes);
    if (!encoded) return null;
    const { version, spec, codewords } = encoded;
    const stream = interleave(spec, codewords);
    const n = spec.size;
    const base = buildBaseMatrix(version, spec);

    // Place data bits upward/downward in 2-column zig-zag
    let bitIdx = 0;
    const totalBits = stream.length * 8;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const upward = (((n - 1 - (right > 6 ? right : right + 1)) / 2) % 2) === 0;
      for (let step = 0; step < n; step++) {
        const r = upward ? n - 1 - step : step;
        for (let dc = 0; dc < 2; dc++) {
          const c = right - dc;
          if (base.reserved[r][c]) continue;
          const bit = bitIdx < totalBits ? (stream[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1 : 0;
          base.grid[r][c] = bit;
          bitIdx++;
        }
      }
    }

    let bestGrid = null;
    let bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const candidate = base.grid.map(row => new Uint8Array(row));
      const fn = MASKS[m];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (!base.reserved[r][c] && fn(r, c)) candidate[r][c] ^= 1;
        }
      }
      applyFormatBits(candidate, n, m);
      const penalty = scorePenalty(candidate, n);
      if (penalty < bestScore) {
        bestScore = penalty;
        bestGrid = candidate;
      }
    }
    return bestGrid.map(row => Array.from(row));
  }

  function svg(text, options = {}) {
    const grid = matrix(text);
    if (!grid) return '';
    const margin = options.margin ?? 2;
    const n = grid.length;
    const view = n + margin * 2;
    const paths = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!grid[r][c]) continue;
        const x = c + margin;
        const y = r + margin;
        paths.push(`M${x},${y}h1v1h-1z`);
      }
    }
    const label = options.label ? ` role="img" aria-label="${String(options.label).replace(/"/g, '&quot;')}"` : ' aria-hidden="true"';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${view} ${view}" shape-rendering="crispEdges"${label}><rect width="${view}" height="${view}" rx="2.2" fill="var(--qr-bg, #ffffff)"/><path d="${paths.join('')}" fill="var(--qr-fg, #140d16)"/></svg>`;
  }

  const api = { matrix, svg };
  if (typeof module !== 'undefined') module.exports = api;
  else globalThis.NyanimeQR = api;
})();
