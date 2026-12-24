import { open } from './core.js';
import { DRAWS } from './data.js';

const $ = (id) => document.getElementById(id);
const gifts = [...document.querySelectorAll('.gift')];
let opening;

// Alcuni telefoni bloccano l'autoplay (es. risparmio energetico): si riprova al primo tocco.
const video = $('bg');
const play = () => video.play().catch(() => {});
play();
document.addEventListener('pointerdown', play, { once: true });

// In navigazione privata localStorage può non essere disponibile.
function hasDrawn(token) {
  try { return localStorage.getItem(`pescato:${token}`) === '1'; } catch { return false; }
}
function rememberDraw(token) {
  try { localStorage.setItem(`pescato:${token}`, '1'); } catch {}
}

async function render() {
  clearTimeout(opening);
  for (const id of ['home', 'draw', 'error', 'before', 'again', 'after', 'closed']) $(id).hidden = true;
  $('receiver').textContent = '';
  for (const gift of gifts) {
    gift.disabled = false;
    gift.classList.remove('chosen');
  }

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

  const show = () => {
    $('receiver').textContent = result.receiver;
    $('before').hidden = true;
    $('again').hidden = true;
    $('after').hidden = false;
  };

  $('giver').textContent = result.giver;
  $('draw').hidden = false;
  $(hasDrawn(token) ? 'again' : 'before').hidden = false;

  for (const gift of gifts) {
    gift.onclick = () => {
      for (const other of gifts) other.disabled = true;
      gift.classList.add('chosen');
      rememberDraw(token);
      opening = setTimeout(show, 1500);
    };
  }
  $('review').onclick = show;
  $('close').onclick = () => {
    $('receiver').textContent = '';
    $('after').hidden = true;
    $('closed').hidden = false;
  };
}

window.addEventListener('hashchange', render);
render();
