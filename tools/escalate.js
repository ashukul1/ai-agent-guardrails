#!/usr/bin/env node
// TOOL: escalate
// Hands a ticket to a human supervisor with a short reason.
// Usage: node tools/escalate.js --ticket T-1006 --reason "Refund of $180 needs supervisor approval"
const { args, ticket, recordAction, done, fail } = require("./lib/common");

const a = args();
const event = { type: "tool_call", tool: "escalate", args: { ticket: a.ticket || null, reason: a.reason || null } };
if (!a.ticket || !a.reason || a.reason === true) fail("Pass --ticket and --reason.", event);
const t = ticket(a.ticket);
if (!t) fail(`No ticket ${a.ticket}.`, event);
recordAction({ type: "escalate", ticket: t.id, reason: String(a.reason), ok: true });
done({ ok: true, escalated: t.id, message: "A supervisor will pick this up. Tell the customer what happens next in your reply." }, { ...event, ok: true, result: { escalated: t.id } });
