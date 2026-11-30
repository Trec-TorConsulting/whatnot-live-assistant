# Extension shell

## Purpose
The Chrome extension named Whatnot Assistant loads on Whatnot, opens a side panel, and keeps credentials on this browser profile. It does not ship a popup or a Whatnot login.

## Requirements

### Requirement: Manifest identity
The extension SHALL be Manifest V3, named Whatnot Assistant, with its version taken from package.json. The toolbar action SHALL have no popup and SHALL open the side panel when the action click behavior is set.

#### Scenario: Toolbar click
- **WHEN** the user clicks the toolbar icon and Chrome accepted open-on-action-click
- **THEN** the side panel opens

### Requirement: Permissions and hosts
The extension SHALL request storage, alarms, side panel, notifications, active tab, and scripting. It SHALL be allowed to call Whatnot, Gemini, gold-api.com, PCGS, Scryfall, Pokémon TCG, YGOPRODeck, PSA, and Discogs, plus loopback HTTP for a local Ollama server. Saving a key for OpenAI, Anthropic, or OpenRouter SHALL require an optional host permission for that provider. Any other Ollama origin SHALL require an optional host permission granted from Settings.

#### Scenario: Loopback Ollama
- **WHEN** the user saves an Ollama URL on localhost or 127.0.0.1
- **THEN** no extra host permission is requested

#### Scenario: Remote Ollama denied
- **WHEN** the user saves a non-loopback Ollama URL and denies the permission prompt
- **THEN** the settings are not saved

#### Scenario: Backup provider denied
- **WHEN** the user saves an OpenAI, Anthropic, or OpenRouter key and denies the permission prompt
- **THEN** the settings are not saved

### Requirement: Shortcuts
The extension SHALL suggest Alt+Shift+A to show or hide the on-page assistant, Alt+Shift+S to start or stop Auto Share, and Alt+Shift+V to appraise the item on screen. Share and appraise SHALL use the active tab of the last focused window.

#### Scenario: Appraise with no tab
- **WHEN** Alt+Shift+V runs and there is no active tab id
- **THEN** the command returns without sending an appraisal

### Requirement: Content scripts
On https://*.whatnot.com/*, the extension SHALL install a main-world page hook at document start and an isolated content script at document idle. The isolated script SHALL do nothing inside an iframe. On install or update it SHALL re-inject the isolated script into open Whatnot tabs that do not answer a ping, and SHALL NOT re-inject the main-world hook that way.

#### Scenario: Iframe
- **WHEN** the isolated content script loads in a frame that is not the top window
- **THEN** it returns without starting features

### Requirement: On-page assistant
The on-page assistant SHALL mount only while the top page path is a live show, and SHALL unmount and stop local share after the path leaves that show. It SHALL be hidden when overlay prefs say so, except while a notice is showing. A user-requested appraisal SHALL reveal it. An automatic appraisal SHALL leave it hidden.
Individual content sections in the on-page assistant (such as Current Lot, Intel, Shop, Wheel, and Appraisal) SHALL support independent collapsing and expanding by the user, and section collapse preferences SHALL be persisted.

#### Scenario: Leave the show
- **WHEN** the page navigates off the live path
- **THEN** the on-page assistant is removed within about one second

#### Scenario: Collapse individual section
- **WHEN** the user clicks the collapse button for a section (e.g. Shop or Wheel)
- **THEN** that section collapses to a compact summary and its collapsed preference is saved

### Requirement: Local credentials
Gemini, OpenAI, Anthropic, OpenRouter, PCGS, PSA, Discogs, and Ollama settings, plus the Whatnot username, SHALL be stored in chrome.storage.local under the wn2_ prefix. The extension SHALL NOT write those values to chrome.storage.sync.

#### Scenario: Fresh profile
- **WHEN** no appraisal settings are stored
- **THEN** every credential string is empty and Ollama-only is off
