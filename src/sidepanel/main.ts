import { SECOND } from '../shared/time';
import { initAlerts } from './sections/alerts';
import { initBulk, renderBulk } from './sections/bulk';
import { initBuys } from './sections/buys';
import { initDiagnose } from './sections/diagnose';
import { initLive, renderLive } from './sections/live';
import { initSettings } from './sections/settings';
import { initShare, renderShare } from './sections/share';
import { initWheel, renderWheel } from './sections/wheel';
import { $, startTabTracking } from './ui';

const TAB_KEY = 'wn2_sidepanel_tab';

const showTab = (name: string) => {
  for (const b of document.querySelectorAll<HTMLButtonElement>('#tabs button')) b.classList.toggle('active', b.dataset.tab === name);
  for (const p of document.querySelectorAll<HTMLElement>('main[data-panel]')) p.hidden = p.dataset.panel !== name;
  localStorage.setItem(TAB_KEY, name);
};

const init = async () => {
  $('#tabs').addEventListener('click', (e) => {
    const tab = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-tab]')?.dataset.tab;
    if (tab) showTab(tab);
  });
  showTab(localStorage.getItem(TAB_KEY) ?? 'live');

  await startTabTracking();
  await Promise.all([initLive(), initShare(), initBulk(), initBuys(), initAlerts(), initSettings(), initWheel()]);
  initDiagnose();

  // Collapsible cards support in sidepanel
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const h2 = target.closest('h2');
    if (!h2) return;
    const card = h2.closest('.card');
    if (card && card.id) {
      card.classList.toggle('collapsed');
      localStorage.setItem(`wn2_sidepanel_card_${card.id}`, card.classList.contains('collapsed') ? '1' : '0');
    }
  });

  for (const card of document.querySelectorAll<HTMLElement>('.card[id]')) {
    if (localStorage.getItem(`wn2_sidepanel_card_${card.id}`) === '1') {
      card.classList.add('collapsed');
    }
  }

  // Countdowns (lot timers, job waits, share waits, wheel freshness) tick once a second.
  setInterval(() => {
    renderBulk();
    renderLive();
    renderShare();
    renderWheel();
  }, SECOND);
};

void init();
