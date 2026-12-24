import { open } from './core.js';
import { DRAWS } from './data.js';

const $ = (id) => document.getElementById(id);

// Alcuni telefoni bloccano l'autoplay (es. risparmio energetico): si riprova al primo tocco.
const video = $('bg');
const play = () => video.play().catch(() => {});
play();
document.addEventListener('pointerdown', play, { once: true });

async function render() {
  for (const id of ['home', 'draw', 'error', 'after', 'closed']) $(id).hidden = true;
  $('before').hidden = false;
  $('receiver').textContent = '';

  const token = location.hash.slice(1);
  if (!token) {
    $('home').hidden = false;
    return;
  }

  const result = await open(token, DRAWS);
  if (!result) {
    $('error').hidden = false;
    return;
  }

  $('giver').textContent = result.giver;
  $('draw').hidden = false;
  $('reveal').onclick = () => {
    $('receiver').textContent = result.receiver;
    $('before').hidden = true;
    $('after').hidden = false;
  };
  $('close').onclick = () => {
    $('receiver').textContent = '';
    $('after').hidden = true;
    $('closed').hidden = false;
  };
}

window.addEventListener('hashchange', render);
render();
