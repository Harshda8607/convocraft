# ConvoCraft — Intelligent Multi-Intent Chatbot

A modular, session-aware multi-intent conversational assistant featuring input normalization, readable `if / else if / else` intent routing with function maps, nested help menus, multi-step guided workflows, and a refined React + Tailwind CSS chat workspace.

## Features

- **Multi-Intent Routing**: Handles Greetings, FAQs, Product & Plan Information, Guided Plan Advisor, Order & Account Help, Feedback Collection, and Session Controls.
- **Input Normalization**: Trims whitespace, converts input to lowercase, strips punctuation consistently, and extracts entities (Order IDs like `ORD-1042`, emails, 1–5 ratings, and user names).
- **Nested Help Menus & Multi-Step Flows**: Supports hierarchical menu selection, slot capture, and step-by-step guidance.
- **Session Memory & Stack Navigation**: Remembers active topic, current step, user details, and navigation history across turns and browser refreshes.
- **Global Session Commands**: Use `help`, `back`, `restart`, or `exit` (and `resume` after exiting) from any point in the conversation.

## Install & Launch

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

## Architecture

- `src/engine/normalizer.ts` — Input normalization and entity extraction
- `src/engine/intents.ts` — Keyword dictionaries, `if / else if / else` classifier, and `INTENT_HANDLERS` function map
- `src/engine/flows.ts` — Nested menus and multi-step conversation state transitions
- `src/engine/session.ts` — Session state, `back` navigation stack, and local storage persistence
- `src/engine/chatbot.ts` — Main `processUserMessage` orchestrator with blank-input and error guards
- `src/data/knowledgeBase.ts` — Products, sample orders (`ORD-1042`, `ORD-2085`, `ORD-3190`), FAQs, and example flows
- `src/components/` — Modular React UI (`TopBar`, `SessionSidebar`, `ChatMessageItem`, `FlowsView`, `SetupGuideView`)
