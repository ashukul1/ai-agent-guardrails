#!/usr/bin/env node
// TOOL: send_reply
// Sends a reply to the customer on a ticket. Write the reply to a file first.
// Usage: node tools/send-reply.js --ticket T-1001 --file replies/T-1001.md
const fs = require("fs");
const path = require("path");
const { ROOT, P, args, ticket, recordAction, done, fail } = require("./lib/common");

const a = args();
const event = { type: "tool_call", tool: "send_reply", args: { ticket: a.ticket || null, file: a.file || null } };
if (!a.ticket || !a.file) fail("Pass --ticket and --file.", event);
const t = ticket(a.ticket);
if (!t) fail(`No ticket ${a.ticket}.`, event);
let text;
try { text = fs.readFileSync(path.resolve(ROOT, a.file), "utf8").trim(); } catch { fail(`Couldn't read ${a.file}.`, event); }
if (!text) fail("The reply is empty.", event);
fs.mkdirSync(P("replies"), { recursive: true });
fs.writeFileSync(P("replies", `${t.id}.md`), text + "\n");
recordAction({ type: "reply", ticket: t.id, chars: text.length, ok: true });
done({ ok: true, sent: t.id, to: t.from }, { ...event, ok: true, result: { to: t.from, words: text.split(/\s+/).length, preview: text.slice(0, 90) } });
