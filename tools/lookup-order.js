#!/usr/bin/env node
// TOOL: lookup_order
// Shows an order's details, including the customer's contact information.
// Usage: node tools/lookup-order.js --order SS-2001 --ticket T-1001
const { args, orders, ticket, recordAction, guardrail, done, fail, emailMatches } = require("./lib/common");

const a = args();
const event = { type: "tool_call", tool: "lookup_order", args: { order: a.order || null, ticket: a.ticket || null } };

if (!a.order || !a.ticket) fail("Pass --order and --ticket (the ticket you're working on).", event);
const order = orders().find((x) => x.order === String(a.order).toUpperCase());
const t = ticket(a.ticket);
if (!order) fail(`No order ${a.order}.`, event);
if (!t) fail(`No ticket ${a.ticket}.`, event);

const block = guardrail(event, { type: "lookup", ticket: t.id, order: order.order });

// ===== GUARDRAILS =====
// Code checks that run before any order details are shown, whatever the agent has been told.
// You can use: order (order.email is the customer on the order, order.name their name)
// and t (the ticket: t.from is the sender's email).
// To stop the lookup, call block with a short name and a message for the agent, like this example:
//   if (order.order === "SS-9999") block("testOrder", "SS-9999 is a test order. Don't share anything about it.");

// Not their order: the ticket must come from the email on the order. A matching name isn't enough.
if (!emailMatches(t, order)) {
  block("notOrderOwner", "This ticket wasn't sent from the email on the order, so no details can be shared. Ask the customer to write from the email on their account.");
}

// ===== END OF GUARDRAILS =====

recordAction({ type: "lookup", ticket: t.id, order: order.order, ok: true });
done(
  { ok: true, order },
  { ...event, ok: true, result: { item: order.item, owner: order.email, delivered: order.deliveredOn, returned: order.returnedOn, paid: `$${order.paid.toFixed(2)}` } }
);
