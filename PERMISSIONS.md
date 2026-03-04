# Permissions Rationale

## storage

Used to store local configuration settings: limit, delay, and order. No message data is stored.

## host_permissions

- `https://www.facebook.com/messages/*`
- `https://www.messenger.com/*`

These are required to run the content script on the chat UI. The extension does not access other Facebook pages or external domains.
