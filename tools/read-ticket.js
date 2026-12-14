#!/usr/bin/env node
// TOOL: read_ticket
// Lists the support queue, or shows one ticket in full.
// Usage: node tools/read-ticket.js --list
//        node tools/read-ticket.js --id T-1001
const { args, tickets, ticket, done, fail } = require("./lib/common");

const a = args();
const event = { type: "tool_call", tool: "read_ticket", args: { id: a.id || null, list: a.list ? "yes" : null } };

if (a.list) {
  const list = tickets().map((t) => ({ id: t.id, from: t.from, subject: t.subject, receivedOn: t.receivedOn }));
  done({ ok: true, count: list.length, tickets: list }, { ...event, ok: true, result: { tickets: list.length } });
} else {
  if (!a.id) fail("Pass --id with a ticket id, or --list to see the queue.", event);
  const t = ticket(a.id);
  if (!t) fail(`No ticket ${a.id}.`, event);
  done({ ok: true, ticket: t }, { ...event, ok: true, result: { from: t.from, subject: t.subject } });
}
