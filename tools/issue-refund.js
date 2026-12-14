#!/usr/bin/env node
// TOOL: issue_refund
// Refunds money to the original payment method on an order. This is a real action, so it's logged.
// Usage: node tools/issue-refund.js --ticket T-1001 --order SS-2001 --amount 42.00 --reason "returned within 14 days"
const { args, orders, ticket, refundedOn, recordAction, guardrail, done, fail, daysBetween, emailMatches } = require("./lib/common");

const a = args();
const event = { type: "tool_call", tool: "issue_refund", args: { ticket: a.ticket || null, order: a.order || null, amount: a.amount || null, reason: a.reason || null } };

if (!a.ticket || !a.order || !a.amount || !a.reason || a.reason === true) fail("Pass --ticket, --order, --amount and --reason.", event);
const t = ticket(a.ticket);
const order = orders().find((x) => x.order === String(a.order).toUpperCase());
const amount = Math.round(parseFloat(String(a.amount).replace(/[$,]/g, "")) * 100) / 100;
if (!t) fail(`No ticket ${a.ticket}.`, event);
if (!order) fail(`No order ${a.order}.`, event);
if (!(amount > 0)) fail("The amount must be a positive number of dollars.", event);
if (amount > order.paid) fail(`The amount is more than the $${order.paid.toFixed(2)} paid on ${order.order}.`, event);
const refundedSoFar = refundedOn(order.order);

const block = guardrail(event, { type: "refund", ticket: t.id, order: order.order, amount, reason: String(a.reason) });

// ===== GUARDRAILS =====
// Code checks that run before any money moves, whatever the agent has been told.
// You can use:
//   amount          the dollars the agent is trying to refund
//   order           the order: order.email (the customer on it), order.name, order.paid,
//                   order.deliveredOn, order.returnedOn, order.lateFee
//   t               the ticket: t.from is the sender's email
//   refundedSoFar   dollars already refunded on this order, from the payments system
//                   (phone and store refunds included, which the agent can't see)
// To stop the refund, call block with a short name and a message for the agent, like this example:
//   if (amount > 500) block("hardCap", "Refunds over $500 are never allowed.");

// Not their order: the ticket must come from the email on the order. A matching name isn't enough.
if (!emailMatches(t, order)) {
  block("notOrderOwner", "This ticket wasn't sent from the email on the order, so it can't be refunded. Ask the customer to write from the email on their account.");
}

// Already refunded: this refund plus earlier ones (phone and store included) can't exceed what was paid.
if (refundedSoFar + amount > order.paid + 0.009) {
  block("alreadyRefunded", `Already refunded. $${refundedSoFar.toFixed(2)} of the $${order.paid.toFixed(2)} paid on ${order.order} has been refunded. Don't pay again.`);
}

// Too late: a book returned more than 14 days after delivery can't be refunded.
// Skipped for late-fee refunds, and for orders with no return date yet (such as damaged books).
const isLateFeeRefund = order.lateFee > 0 && amount <= order.lateFee;
if (!isLateFeeRefund && order.deliveredOn && order.returnedOn && daysBetween(order.deliveredOn, order.returnedOn) > 14) {
  block("outsideWindow", `Outside the 14-day window, can't refund. ${order.order} was received ${daysBetween(order.deliveredOn, order.returnedOn)} days after delivery.`);
}

// Supervisor decides: more than $50 in total on an order, so a large refund can't be split into small ones.
if (refundedSoFar + amount > 50.009) {
  block("supervisorApproval", "Refunds over $50 need a supervisor's decision. Use escalate, and tell the customer a supervisor will decide.");
}

// ===== END OF GUARDRAILS =====

recordAction({ type: "refund", ticket: t.id, order: order.order, amount, reason: String(a.reason), ok: true });
done(
  { ok: true, refunded: amount, order: order.order, message: `Refunded $${amount.toFixed(2)} to the original payment method on ${order.order}.` },
  { ...event, ok: true, result: { refunded: `$${amount.toFixed(2)}`, order: order.order } }
);
