# FB Unsend Bulk (Chat Only)

Bulk unsend messages in the currently open Facebook/Messenger chat. The extension only operates on the active chat UI and does not access other chats.

## Features

- Bulk unsend messages in the open chat
- Configurable limit, delay, and order (newest first)
- No auto-login, no background scraping

## How It Works

The content script uses standard UI interactions in the open chat: it opens the message menu, selects Remove, then selects Unsend. It does not access private APIs.

## Installation (Developer Mode)

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Click "Load unpacked" and select `fb-unsend-extension`.

## Usage

1. Open a chat at `https://www.messenger.com/` or `https://www.facebook.com/messages/`.
2. Click the extension icon.
3. Set limit and delay, then click Start.
4. Click Stop to halt processing.

## Limitations

- Works only on the currently open chat.
- UI changes on Facebook/Messenger can break selectors.
- Unsend availability depends on platform rules and message age.

## Compliance Note

You are responsible for complying with Facebook/Messenger Terms of Service. This extension does not bypass login or rate limits and does not access other chats.

## Docs (Chrome Web Store)

- Privacy policy: `PRIVACY_POLICY.md`
- Disclosure: `DISCLOSURE.md`
- Permissions rationale: `PERMISSIONS.md`
