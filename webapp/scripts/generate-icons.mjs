import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const outputDirectory = resolve(scriptDirectory, '../public/icons');

const crcTable = Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  return value >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, checksum]);
}

function createIcon(size) {
  const pixels = Buffer.alloc(size * size * 4);
  const scale = size / 512;
  const color = {
    dark: [36, 56, 45, 255],
    green: [35, 122, 87, 255],
    cream: [237, 243, 238, 255],
    lime: [183, 223, 145, 46],
  };

  function blendPixel(x, y, rgba) {
    const column = Math.round(x);
    const row = Math.round(y);
    if (column < 0 || row < 0 || column >= size || row >= size) return;
    const index = (row * size + column) * 4;
    const alpha = rgba[3] / 255;
    pixels[index] = Math.round(rgba[0] * alpha + pixels[index] * (1 - alpha));
    pixels[index + 1] = Math.round(
      rgba[1] * alpha + pixels[index + 1] * (1 - alpha),
    );
    pixels[index + 2] = Math.round(
      rgba[2] * alpha + pixels[index + 2] * (1 - alpha),
    );
    pixels[index + 3] = 255;
  }

  function fillCircle(centerX, centerY, radius, rgba) {
    const cx = centerX * scale;
    const cy = centerY * scale;
    const r = radius * scale;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y += 1) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x += 1) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r ** 2) blendPixel(x, y, rgba);
      }
    }
  }

  function fillRoundedRect(left, top, width, height, radius, rgba) {
    const x0 = left * scale;
    const y0 = top * scale;
    const x1 = (left + width) * scale;
    const y1 = (top + height) * scale;
    const r = radius * scale;
    for (let y = Math.floor(y0); y < Math.ceil(y1); y += 1) {
      for (let x = Math.floor(x0); x < Math.ceil(x1); x += 1) {
        const nearestX = Math.max(x0 + r, Math.min(x, x1 - r));
        const nearestY = Math.max(y0 + r, Math.min(y, y1 - r));
        if ((x - nearestX) ** 2 + (y - nearestY) ** 2 <= r ** 2) {
          blendPixel(x, y, rgba);
        }
      }
    }
  }

  function fillCapsule(left, top, width, height, rgba) {
    fillRoundedRect(left, top, width, height, height / 2, rgba);
  }

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const index = (y * size + x) * 4;
      pixels.set(color.dark, index);
    }
  }

  fillCircle(408, 92, 118, [35, 122, 87, 217]);
  fillCircle(116, 426, 96, color.lime);
  fillRoundedRect(151, 113, 210, 286, 51, color.cream);
  fillCapsule(194, 190, 124, 24, color.green);
  fillCapsule(194, 244, 124, 24, color.green);
  fillCapsule(194, 298, 90, 24, color.green);
  fillCircle(174, 202, 10, color.dark);
  fillCircle(174, 256, 10, color.dark);
  fillCircle(174, 310, 10, color.dark);

  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    pixels.copy(raw, rowStart + 1, y * size * 4, (y + 1) * size * 4);
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync(outputDirectory, { recursive: true });
for (const [filename, size] of [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['maskable-512.png', 512],
  ['apple-touch-icon.png', 180],
]) {
  writeFileSync(resolve(outputDirectory, filename), createIcon(size));
}

console.log(`Generated CampusFlow PWA icons in ${outputDirectory}`);
