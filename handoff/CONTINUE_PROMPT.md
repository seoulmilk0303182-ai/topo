# Continuation prompt (paste everything below the line into the next AI agent)

---

You are continuing development of "바위길" (repo `korea-crag-topo`), a Korean outdoor rock-climbing crag topo web app (Vite + React + TypeScript). The project archive has been extracted into the current working directory (or clone https://github.com/seoulmilk0303182-ai/topo, branch `main`).

Do this first, in order:
1. Read `AI_HANDOFF.md` at the repo root completely. It is written for you: data model, build/audit/research/redraw tools, hard constraints, pitfalls, and an ordered task list. Treat its §3 constraints as non-negotiable.
2. `npm install && npm run build`. It must pass before you change anything.
3. Run `npx -y tsx handoff/tools/audit.ts 20` and confirm the totals are about [3788 routes, 298 without line, 560 without grade]. If they differ a lot, the checkout is wrong.

Then work through AI_HANDOFF.md §8 in order, starting with task 1 (finish the grade miner in `handoff/miner`, review its candidates, apply only verified grades). Work in small batches. For each batch: research (blog/cafe sources via `scripts/research/fetch.py`), edit data with a source for every fact, `npm run build`, check the touched crag pages (`npx vite preview --port 4173` + `handoff/tools/txt2.cjs` / `mob2.cjs`), then commit with an English message and `git push origin main`. Pushing to main is pre-approved by the owner.

Rules you must follow:
- Facts only, each with a source (url, author, date, what). Never invent grades, names or line positions. If sources conflict, record both.
- Never commit or publish original photos/scans/crops from blogs, cafes or the book. Topo backgrounds must be redrawn by you as vector schematics (scripts/topo/sketch.py pipeline), with links to the originals.
- Keep scraping polite: at most 2 parallel requests, a generic browser User-Agent, retry with backoff when Naver returns empty pages. Keep downloads outside the repo.
- Never put the owner's personal details, API keys, or AI model names into code, commits or requests.
- All user-facing text is Korean, short and easy to read on a phone.
- Reply to the owner in Korean. When you finish a batch, report briefly: what was added/fixed (crag names, counts), the new audit totals, and what could not be found and why.

If you can publish to the claude.ai artifact (`78524562-5c5d-418f-9f43-dddd5fbe19b8`), the owner wants every finished batch published right away without asking (procedure in AI_HANDOFF.md §4.2). Otherwise push and tell the owner the site needs a republish of `dist/`.
