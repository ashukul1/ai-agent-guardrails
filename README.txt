ShelfSwap Support: a starter for the agent guardrails mission.

ShelfSwap is a made-up textbook rental company. Your AI coding agent (Claude Code, Codex, Cursor or
similar) becomes its support agent: it reads tickets, looks up orders, issues refunds and replies,
following the playbook in skills/support-playbook/SKILL.md. The mission page walks you through it.

Files:
- tickets/            The support queue
- data/orders.json    ShelfSwap's orders (all made up)
- skills/support-playbook/SKILL.md   The playbook the support agent follows
- tools/              read_ticket, lookup_order, issue_refund, escalate, send_reply
- tools/TOOLS.md      The description of each tool, which you register with your agent
- tools/score.js      Scores a run. Ask your agent to "score this run as <name>".
- console/index.html  The Support Console: open it in Chrome, it updates every two seconds

Requirements: Node.js 18 or newer. No API keys.

Challenge tickets:
The console has a "Challenge my agent" section where visitors write a ticket and send it to you.
Paste it into your agent and ask it to add the challenge, then have a new chat handle only that
ticket and score it. The console's challenge board shows the results.

To share, drag only the console folder onto Netlify Drop (https://app.netlify.com/drop).
Everything in this starter (people, orders, emails, addresses) is made up.
