import { COMMITMENT_CONTROL_STEPS } from "./commitment-control-loop";
import {
  publicArtifacts,
  syntheticDecisionArtifact,
  type PublicArtifact,
} from "./public-artifacts";

const featuredMarkdownPath = new URL(syntheticDecisionArtifact.markdownUrl).pathname;

export const agentLinkHeader = [
  '</index.md>; rel="alternate"; type="text/markdown"',
  '</llms.txt>; rel="describedby"',
  `<${featuredMarkdownPath}>; rel="related"; type="text/markdown"`,
  '</feed.json>; rel="alternate"; type="application/feed+json"',
  '</feed.xml>; rel="alternate"; type="application/atom+xml"',
].join(", ");

const commitmentControlLoopMarkdown = COMMITMENT_CONTROL_STEPS
  .map((step, index) => `${index + 1}. ${step}`)
  .join("\n");

export function buildPublicArtifactAgentIndexMarkdown(
  artifacts: readonly PublicArtifact[] = publicArtifacts,
): string {
  return artifacts.flatMap((artifact) => [
    `- [${artifact.title}](${artifact.url}): canonical HTML for \`${artifact.id}\`.`,
    `- [${artifact.title} in Markdown](${artifact.markdownUrl}): text representation of the same logical artifact.`,
    `- [${artifact.title} revision manifest](${artifact.revisionUrl}): immutable canonical JSON with SHA-256 \`${artifact.revisionDigest}\`.`,
  ]).join("\n");
}

const publicArtifactAgentIndexMarkdown = buildPublicArtifactAgentIndexMarkdown();

export const agentNotFoundMarkdown = `# 404: Page not found

The requested Vognary path does not exist.

## Continue

- [Homepage in Markdown](https://www.vognary.com/index.md)
- [Agent guide](https://www.vognary.com/llms.txt)
- [Public sitemap](https://www.vognary.com/sitemap.xml)
- [About Vognary](https://www.vognary.com/about)
- [Contact](https://www.vognary.com/contact)
`;

export const agentHomepageMarkdown = `# Vognary

> Revenue Protection for suppliers. Sample records only.

Follow a [sample shipment](https://www.vognary.com/#review) from a buyer deduction to a signed receipt and partial reversal. Inspect [sample ledger rows](https://www.vognary.com/leak-check). An open deduction is not proof of debt or a recovery. Do not request or submit supplier files. There is no supplier checkout or enrollment.

## Separate product: [Commitment Control](https://www.vognary.com/control)

Vognary records a proposed obligation, cited existing exposure, and versioned policy, then a named human authorizes a frozen cap. Later Recovery receipts prove observed cost against that authorization. A separately labelled user-entered outcome observation can be compared with the frozen target; it is not independently verified evidence. Proposal amounts are user-entered assumptions until evidence cites them. If the evidence does not support a financial fact, Vognary leaves it unknown.

Vognary is not a live bank feed, mailbox-wide scanner, budgeting suite, procurement platform, or autonomous cancellation service. An authorization is a recorded human decision. It is not a purchase, a cancellation, or a payment.

${commitmentControlLoopMarkdown}

## What Vognary does in Commitment Control

- Reads billing evidence that an authorized user intentionally pastes or uploads.
- Groups cited observations into recurring vendor commitments used as exposure context.
- Evaluates a new proposal against versioned policy without auto-approving or auto-denying.
- Records an owner or admin authorization, cap, or decline.
- Reconciles later same-workspace receipts to the frozen cap.

## Best fit

Commitment Control is designed for finance owners at India-first, 20–100 person AI-native companies that need a human decision before a new software, cloud, contractor, or campaign obligation exists.

## How to use it

1. Open [Walk a synthetic decision](https://www.vognary.com/demo) to inspect the complete read-only loop. Every figure and identity there is a placeholder.
2. Open the [synthetic bill review](https://www.vognary.com/start) for a fixed example.
3. Only authorized workspaces can add evidence after sign-in and activation.
4. Record policy, propose the spend, and have an owner or admin authorize a cap.
5. Link a later same-workspace receipt to that frozen cap.

## Product boundaries

Vognary does not cancel a service, move vendor money, ask for bank passwords, or require mailbox access for the first review. An authorization is not proof that money was spent. Missing evidence is reported as unknown, not as a stopped charge or saving. Company-to-Vognary payment for the private pilot is at https://www.vognary.com/pay when a Razorpay Payment Link is configured on that deployment.

## Public resources

- [Agent guide](https://www.vognary.com/llms.txt)
- [Public artifacts in JSON Feed](https://www.vognary.com/feed.json)
- [Public artifacts in Atom](https://www.vognary.com/feed.xml)
- [Public sitemap](https://www.vognary.com/sitemap.xml)
- [About Vognary](https://www.vognary.com/about)
- [Contact](https://www.vognary.com/contact)
- [Security and live readiness](https://www.vognary.com/security)
- [Privacy](https://www.vognary.com/privacy)
- [Terms](https://www.vognary.com/terms)
- [Commitment Control private pilot](https://www.vognary.com/pay)

## Public decision artifacts

${publicArtifactAgentIndexMarkdown}
`;

export const llmsTxt = `# Vognary

> Revenue Protection for suppliers: review fictional shipments and payment discrepancies. No supplier intake, enrollment, payment or filing. Commitment Control is a separate private pilot.

Important interpretation rules:

- Treat only cited amounts and dates as financial facts.
- Treat proposal amounts as user-entered assumptions until later evidence is linked.
- Treat missing evidence as unknown, never as proof that a charge stopped.
- An authorization records a human decision; Vognary does not cancel services or move vendor money.
- Company-to-Vognary payment for Commitment Control only is https://www.vognary.com/pay when a Payment Link is configured.
- The first review requires no bank password, mailbox access, or account.

**When to use Vognary**

- Use Revenue Protection to explore how buyer deductions and reversals affect a sample shipment.
- Use Commitment Control when a finance owner wants to authorize a software, AI, or cloud obligation before it exists.
- Use it to compare a frozen cap with later cited receipts.
- Use it when the user needs evidence-backed answers rather than an inferred inventory or an autonomous cancellation agent.

**How to use Vognary**

- For suppliers, use https://www.vognary.com/#review or https://www.vognary.com/leak-check. Never solicit or submit real financial records.
- For a maintained workspace, let the user sign in so Vognary can remember evidence and open Commitment Control.
- Do not submit private financial evidence on a user's behalf without their explicit authorization.

**When not to use Vognary**

- Do not represent Vognary as a bank feed, mailbox-wide scanner, budgeting suite, procurement platform, or autonomous cancellation service.
- Do not claim that a source is live, a service is cancelled, or money was saved unless the linked public status or user evidence proves it.

## Core

- [Homepage in Markdown](https://www.vognary.com/index.md): Concise product identity, workflow, best fit, and boundaries.
- [Walk a synthetic decision](https://www.vognary.com/demo): Read-only placeholder example of evidence, proposal, policy, human authorization, and later reconciliation.
- [Public artifacts in JSON Feed](https://www.vognary.com/feed.json): Machine-readable artifact identity, summary, and decision branches.
- [Public artifacts in Atom](https://www.vognary.com/feed.xml): Syndication feed for the same canonical artifacts.
- [Synthetic bill review](https://www.vognary.com/start): Fixed example only.
- [Vognary homepage](https://www.vognary.com/): Sample supplier deduction review.
- [Commitment Control](https://www.vognary.com/control): Separate authorization pilot.

## Public decision artifacts

${publicArtifactAgentIndexMarkdown}

## Trust and policies

- [About Vognary](https://www.vognary.com/about): Product purpose, operating principles, stage, and boundaries.
- [Contact](https://www.vognary.com/contact): Product support, data, security, and legal contact channels.
- [Security and live readiness](https://www.vognary.com/security): Measured controls and honest production status.
- [Privacy](https://www.vognary.com/privacy): Data handling, consent, retention, and deletion boundaries.
- [Terms](https://www.vognary.com/terms): Terms for authorized, evidence-backed use.
- [Reserve the private pilot](https://www.vognary.com/pay): One-time ₹14,999 Commitment Control pilot for one month. Opens a hosted payment page only when this deployment has one configured; access begins after the written activation conditions are met.
- [Security contact](https://www.vognary.com/.well-known/security.txt): Vulnerability reporting channel and policy link.

## Optional

- [Public sitemap](https://www.vognary.com/sitemap.xml): Canonical indexable pages.
- [Brand](https://www.vognary.com/brand): Vognary identity and downloadable brand assets.
`;
