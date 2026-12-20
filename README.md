# Learn Claude 101

A hands-on, lesson-by-lesson introduction to building with the Claude API using TypeScript. Each lesson is a small, standalone script that adds one idea on top of the previous one: from a first API call, to choosing a model, to agent loops, tool use, extended thinking, built-in tools, skills, and MCP servers.

The goal is to read the code, run it, and change it.

## What this repo contains

```
learn-claude-101/
├── src/
│   ├── lesson-01/first-call.ts        # First Messages API call
│   ├── lesson-02/choose-model.ts      # Compare Opus, Sonnet and Haiku on the same prompt
│   ├── lesson-03/agent-loop.ts        # Hand-written agent loop with a custom tool
│   ├── lesson-04/tool-runner.ts       # Same idea with the SDK's tool runner
│   ├── lesson-05/thinking-effort.ts   # Adaptive thinking and effort settings
│   ├── lesson-06/built-in-tool.ts     # Server-side tools: web search and code execution
│   ├── lesson-07/skills.ts            # Upload and use a custom Skill
│   └── lesson-08/mcp.ts               # Connect a remote MCP server (Slack)
├── skills/
│   └── status-report/SKILL.md         # Sample Skill used by lesson 07
├── package.json
└── pnpm-lock.yaml
```

## Lessons at a glance

| # | File | Concept |
|---|------|---------|
| 01 | `src/lesson-01/first-call.ts` | Create a client, send one message, print the text reply. |
| 02 | `src/lesson-02/choose-model.ts` | Run one prompt against three models and compare latency and token usage. |
| 03 | `src/lesson-03/agent-loop.ts` | Write the agent loop yourself: call Claude, run the requested tool, send the result back, repeat until `end_turn`. |
| 04 | `src/lesson-04/tool-runner.ts` | Define tools with Zod (`betaZodTool`) and let `toolRunner` handle the loop. |
| 05 | `src/lesson-05/thinking-effort.ts` | Turn on adaptive thinking and set `effort` to control how hard the model reasons. |
| 06 | `src/lesson-06/built-in-tool.ts` | Use Anthropic-hosted tools (`web_search`, `code_execution`) with no tool code of your own. |
| 07 | `src/lesson-07/skills.ts` | Package a folder with a `SKILL.md`, upload it as a custom Skill, and run it in a code-execution container. |
| 08 | `src/lesson-08/mcp.ts` | Connect a remote MCP server and let Claude call its tools. |

## Prerequisites

- **Node.js 22.6 or newer** (the scripts are TypeScript run directly with Node's type stripping).
- **pnpm** (the project pins `pnpm` 11.22.0 in `package.json`; `devEngines` will prompt to download it).
- **An Anthropic API key** from the [Claude Console](https://console.anthropic.com/).
- **For lesson 08 only:** a Slack MCP token, if you want to run that lesson against Slack.

## Setup

1. Clone the repo and install dependencies:

   ```bash
   pnpm install
   ```

2. Create a `.env` file in the project root:

   ```bash
   ANTHROPIC_API_KEY=your-api-key-here
   # Only needed for lesson 08
   SLACK_MCP_TOKEN=your-slack-mcp-token
   ```

   `.env` is listed in `.gitignore`, so your keys stay out of git. Never commit it.

## Running a lesson

Each lesson is run directly with Node:

```bash
node --experimental-strip-types src/lesson-01/first-call.ts
```

Replace the path with any other lesson file. Each script loads `.env` through `dotenv`, so you do not need to export variables yourself.

Lessons 01 to 07 need only `ANTHROPIC_API_KEY`. Lesson 08 also needs `SLACK_MCP_TOKEN` and a Slack MCP server it can reach. Lesson 07 uploads the Skill in `skills/status-report/` each time it runs, so it creates a new Skill on your account every run.

## Notes

- Lessons call paid API endpoints. Keep `max_tokens` low while you experiment, and check your usage in the Console.
- The models used are Claude 5 family models (for example `claude-haiku-5-5`, `claude-sonnet-5-5`, `claude-opus-5-5`). If a model ID is rejected for your account, swap in one your account can access.
- The scripts are teaching samples, not production code. They favour short, readable examples over error handling and retries.

## Learning path

Work through the lessons in order. Each one assumes the ideas from the lessons before it:

1. Make one call (01).
2. Pick a model and understand tokens and latency (02).
3. Build an agent loop by hand (03), then see the SDK do it for you (04).
4. Control reasoning depth (05).
5. Use tools that Anthropic hosts (06).
6. Package reusable instructions as a Skill (07).
7. Connect external tools through MCP (08).

## Resources

- [Anthropic API documentation](https://docs.anthropic.com/)
- [Anthropic TypeScript SDK](https://github.com/anthropics/anthropic-sdk-typescript)
- [Model Context Protocol](https://modelcontextprotocol.io/)
