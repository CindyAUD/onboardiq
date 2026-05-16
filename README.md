# OnboardIQ — AI-Powered Codebase Onboarding

> Built with IBM Bob at the Lablab.ai × IBM Hackathon 2026

## What It Does

OnboardIQ turns any GitHub repository into an interactive onboarding guide in under 2 minutes.

Paste a repo URL → IBM Bob reads the entire codebase → you get:

- **Architecture Map** — every component, its purpose, tech stack, and dependencies
- **Data Flow** — end-to-end pipeline visualization
- **Onboarding Checklist** — prioritized steps to get a new developer productive
- **Glossary** — domain terms and technical concepts extracted from the code

## Live Demo

[onboardiq.vercel.app](https://onboardiq.vercel.app) ← update after Phase 6

## IBM Bob Integration

All codebase analysis is powered by IBM Bob. See the `/bob_sessions` folder for
exported session reports showing exactly how Bob was used to generate each output.

| Session | What Bob Did |
|---|---|
| `01-architecture-analysis.md` | Analyzed full repo structure and component relationships |
| `02-onboarding-checklist.md` | Generated prioritized developer onboarding steps |
| `03-glossary-extraction.md` | Extracted domain terminology from code and schemas |
| `04-file-explainers.md` | Explained key files in plain English |

## Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS
- **Backend**: Next.js API Routes (serverless)
- **AI Engine**: IBM Bob (agentic codebase analysis)
- **GitHub Integration**: Octokit REST API
- **Deploy**: Vercel

## Local Setup

```bash
git clone https://github.com/YOUR_USERNAME/onboardiq
cd onboardiq
npm install
cp .env.example .env.local
# Add your GITHUB_TOKEN to .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

| Variable | Description |
|---|---|
| `GITHUB_TOKEN` | GitHub Personal Access Token (repo read scope) |

## Project Structure

```
onboardiq/
├── bob_sessions/          # IBM Bob exported session reports (judges: start here)
├── src/
│   ├── app/               # Next.js App Router pages + API routes
│   ├── data/              # Bob-generated JSON analysis files
│   └── lib/               # GitHub client, Bob client, normalizer, types
└── README.md
```