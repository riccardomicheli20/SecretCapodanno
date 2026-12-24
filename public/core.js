const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

async function sha256(text) {
  const data = new TextEncoder().encode(text);
  return new Uint8Array(await crypto.subtle.digest('SHA-256', data));
}

const xor = (a, b) => a.map((v, i) => v ^ b[i]);

// Il token sta solo nel link: senza, data.js non dice chi ha pescato chi.
export async function seal(token, giver, receiver) {
  const plain = new Uint8Array(32);
  const text = new TextEncoder().encode(`${giver}|${receiver}`);
  if (text.length > plain.length) throw new Error('nomi troppo lunghi');
  plain.set(text);
  return {
    id: hex(await sha256(`id:${token}`)),
    box: hex(xor(plain, await sha256(`key:${token}`))),
  };
}

export async function open(token, draws) {
  const box = draws[hex(await sha256(`id:${token}`))];
  if (!box) return null;
  const bytes = Uint8Array.from(box.match(/../g), (h) => parseInt(h, 16));
  const plain = xor(bytes, await sha256(`key:${token}`));
  const [giver, receiver] = new TextDecoder().decode(plain).replace(/\0+$/, '').split('|');
  return { giver, receiver };
}
