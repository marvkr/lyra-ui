# Lyra UI

A desktop interface for Lyra, a personal AI assistant: chat, task steps, tool approvals, a live browser panel and memory. It is an Electron app with a React screen, built with the [Better Design](https://better-design.com) MCP.

![Lyra](preview.png)

## Run it

```
npm install
npm run electron
```

`npm run electron` builds the screen with Vite and opens it in an Electron window. It runs on Windows, macOS and Linux.

## What works

Every control works. The agent is simulated, so a new message runs three steps and returns a placeholder answer.

- Chat: pick a train, allow or deny the seat hold, add the trip to the calendar, attach files, dictate, change the model.
- Chats: new, rename, copy, delete with undo, and search.
- Tasks, Memory, Browser, Files, Travel, Terminal and Settings each have a working page.
- Shortcuts: Ctrl or Cmd+K to search, Ctrl or Cmd+N for a new chat, Ctrl or Cmd+\ to hide the sidebar.

## Connect your Python agent

The screen reads everything from one store, `src/lyra/store.tsx`. Replace the simulated `send` with a call to your agent. Your Python process can serve a local HTTP or WebSocket endpoint, or talk to Electron's main process over IPC. Stream the steps into the `steps` part of the message, and the answer into a `text` part.

## Where things are

- `electron/main.cjs` opens the window.
- `src/App.tsx` holds the app shell.
- `src/components/lyra/` holds the sidebar, chat, approval card, inspector and pages.
- `src/components/ui/` holds the design system components (Lumen Dark from the Better Design catalog).

## Built with Better Design

The design system, the UI and UX principles, and the review checks came from the Better Design MCP. Connect it to your coding agent with:

```
npx better-design
```
