#!/usr/bin/env npx tsx
import { Window } from 'happy-dom';
import {
  classifyBookmarkButton,
  classifyFollowLabel,
  findDialogClose,
  findHostFollowControl,
  findShopSearchInput,
  findShopTabButton,
  promptLine,
} from '../src/content/selectors';

const window = new Window();
// Polyfill DOM globals for selectors
Object.assign(globalThis, {
  window,
  document: window.document,
  HTMLElement: window.HTMLElement,
  Element: window.Element,
  Node: window.Node,
  getComputedStyle: window.getComputedStyle.bind(window),
});

// Polyfill non-zero layout dimensions in happy-dom so isVisible(el) behaves realistically
// @ts-expect-error override mock rect
window.HTMLElement.prototype.getBoundingClientRect = function () {
  return {
    width: 100,
    height: 40,
    top: 10,
    left: 10,
    bottom: 50,
    right: 110,
    x: 10,
    y: 10,
    toJSON: () => {},
  };
};

let failures = 0;

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    failures++;
  } else {
    console.log(`✅ PASSED: ${message}`);
  }
}

console.log('--- Running Whatnot Live Selector Canary Checks ---');

// 1. Follow Control Check
document.body.innerHTML = `
  <header>
    <div class="host-info">
      <button aria-label="Follow coin_master">+ Follow</button>
    </div>
  </header>
  <main>
    <div role="tablist">
      <button role="tab">Chat</button>
      <button role="tab">Shop</button>
    </div>
    <div class="shop-panel">
      <input placeholder="Search products" type="search" />
    </div>
  </main>
  <dialog open>
    <button aria-label="Close dialog">X</button>
  </dialog>
`;

// Verify follow classification
assert(classifyFollowLabel('Follow') === 'not_following', 'classifyFollowLabel detects not_following');
assert(classifyFollowLabel('Following') === 'following', 'classifyFollowLabel detects following');

// Verify host follow control extraction
const followBtn = findHostFollowControl();
assert(followBtn !== null && followBtn.state === 'not_following', 'findHostFollowControl locates host button');

// Verify shop tab button
const shopTab = findShopTabButton();
assert(shopTab !== null && shopTab.textContent === 'Shop', 'findShopTabButton locates Shop tab');

// Verify shop search input
const searchInput = findShopSearchInput();
assert(searchInput !== null, 'findShopSearchInput locates search box');

// Verify dialog close button
const dialog = document.querySelector('dialog');
assert(dialog !== null && findDialogClose(dialog) !== null, 'findDialogClose locates modal close button');

// Verify bookmark button classification
const bookmarkBtn = document.createElement('button');
bookmarkBtn.setAttribute('aria-label', 'Save show');
assert(classifyBookmarkButton(bookmarkBtn)?.state === 'not_bookmarked', 'classifyBookmarkButton identifies not_bookmarked state');
bookmarkBtn.setAttribute('aria-pressed', 'true');
assert(classifyBookmarkButton(bookmarkBtn)?.state === 'bookmarked', 'classifyBookmarkButton identifies bookmarked state');

// Verify promptLine parsing
assert(promptLine('1921 Morgan Silver Dollar BU') === true, 'promptLine keeps coin title');
assert(promptLine('Shipping is $4.85') === false, 'promptLine drops shipping text');
assert(promptLine('Follow Host') === false, 'promptLine drops follow UI text');

console.log('----------------------------------------------------');
if (failures > 0) {
  console.error(`💥 Canary check failed with ${failures} error(s)!`);
  process.exit(1);
} else {
  console.log('🎉 All canary selector checks passed successfully!');
  process.exit(0);
}
