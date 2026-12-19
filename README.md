# Patterra

**A friendly, browser-based knitting chart maker for turning ideas into patterns.**

[Open Patterra](https://patterra.app) · [Read the blog](https://patterra.app/blog) · [Terms](https://patterra.app/terms)

Patterra helps knitters create colorwork charts, experiment with garment shapes, preview their designs as knitted fabric, and export patterns they can actually use. It works on desktop and mobile without requiring an installed application.

**Built with AI using [Lovable](https://lovable.dev), an AI-powered platform for creating web applications.**

## Features

- **Chart editor** — paint with brushes, erase, fill areas, draw rectangles, add solid or dashed guidelines, and transform selections.
- **Reliable editing history** — undo and redo chart, palette, and background changes in one chronological timeline.
- **Colors and symbols** — build a custom palette, estimate unnamed colors, assign symbols, and mark cells outside the fabric as **No Stitch**.
- **Knitted preview** — see the main chart rendered with textured knit stitches and purl bumps.
- **Garment templates** — start from editable sweater and slipover pieces with selectable sizes and gauge.
- **Sizing tools** — generate and manually adjust additional sizes while preserving user edits.
- **Pattern library** — save, revisit, and manage charts with an account.
- **Flexible exports** — download image or PDF charts, written instructions, and a dedicated LooseLoop-compatible PDF for supported patterns.
- **Mobile-friendly controls** — draw continuously with touch, pinch to zoom, pan with an optional joystick, and use touch-friendly editing controls.
- **Multilingual experience** — English, Polish, German, Spanish, and Turkish, including localized search pages.

## Technology

| Area | Tools |
| --- | --- |
| Application | React 19, TypeScript, TanStack Start, TanStack Router |
| Data loading | TanStack Query |
| Styling | Tailwind CSS 4, Radix UI, Lucide icons |
| Backend | Lovable Cloud for authentication, saved data, storage, and server functionality |
| Payments | Stripe-hosted Checkout |
| Documents and images | Canvas APIs, jsPDF |
| Deployment | Cloudflare Workers through the TanStack Start build |

## Local development

### Prerequisites

- [Bun](https://bun.sh/) installed locally
- Service configuration for any account, cloud-data, or payment features you want to exercise

### Install and run

```sh
bun install
bun run dev
```

Vite prints the local development address in the terminal.

### Useful commands

```sh
# Run the test suite
bun test

# Create a production build
bun run build

# Check lint rules
bun run lint

# Format the codebase
bun run format
```

## Project structure

```text
src/
├── components/   Editor, preview, dialogs, and interface controls
├── hooks/        Shared React hooks and application state
├── lib/          Chart logic, exports, templates, server functions, and utilities
├── routes/       TanStack Router pages and API routes
└── styles.css    Tailwind theme and global styles
public/           Static public assets
```

## Configuration

Accounts, saved patterns, analytics, and subscriptions require the corresponding Lovable Cloud and Stripe configuration in the runtime environment. Keep credentials in environment variables or the hosting platform's secret settings; never commit them to the repository.

## Feedback

Patterra is actively evolving. Bug reports and product ideas are welcome through the **Contact** option in the app.
