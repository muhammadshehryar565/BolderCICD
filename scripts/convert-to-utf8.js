const fs = require('fs');
const path = require('path');

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.isFile() && full.endsWith('.js')) files.push(full);
  }
  return files;
}

const allJs = walk(process.cwd());
for (const f of allJs) {
  try {
    const buf = fs.readFileSync(f);
    if (buf.length >= 2 && buf[0] === 0xFF && buf[1] === 0xFE) {
      const str = buf.toString('utf16le');
      fs.writeFileSync(f, str, 'utf8');
      console.log(`Converted UTF-16 LE -> UTF-8: ${f}`);
    } else if (buf.length >= 3 && buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF) {
      const str = buf.toString('utf8').replace(/^\uFEFF/, '');
      fs.writeFileSync(f, str, 'utf8');
      console.log(`Removed UTF-8 BOM: ${f}`);
    }
  } catch (e) {
    console.error(`Failed to process ${f}:`, e.message);
  }
}
