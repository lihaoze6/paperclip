# nextcloud-local

This connector targets the local deployment at `/root/projects/nextcloud`.
It uses the official Nextcloud Talk Bot webhook and response APIs. It does not
register an additional general Nextcloud connector or a generic local proxy.
The qualified deployment target is Nextcloud 34.0.6 with Talk 24.0.8.

## Setup

Enable the existing experimental chat-connectors setting. Choose a company,
one invokable Agent and explicit Nextcloud participants. From the Workturn
source checkout, run:

```sh
node scripts/nextcloud-local/setup.mjs \
  --company COMPANY_UUID --agent AGENT_UUID --user admin
```

The script defaults to local Workturn on port 3100 and Nextcloud on port 8080.
It uses Docker only during provisioning. The server and adapter never need the
Docker socket. It creates a dedicated technical reader account, an application
password, an official Bot and a private conversation. The reader receives no
employee department groups. The conversation owner is `admin`.

The Bot receives `webhook` and `response` features. Its private shared secret and
reader application password enter the existing Workturn credential vault.
Secrets are supplied to official OCC commands through stdin; the generated
resource manifest contains identifiers and progress only. A failed setup reports
its phase and retains its manifest. Rerunning a completed setup verifies the
same connection. Retrying incomplete setup retires only its recorded Bot and
named reader tokens before replacing unfinished credentials.

The script writes `.paperclip-nextcloud-local/` and
`compose.paperclip-nextcloud-local.json` inside the Nextcloud deployment.
The dedicated Nginx service binds only the Docker bridge's host gateway on port
39101. It forwards POST requests for this exact connection's `nextcloud-local`
webhook path to the existing Workturn server. Other paths are rejected. Neither
existing loopback service binding changes. No other IM uses this callback service.

Send a message as a human to discover the external identity. In Workturn's
connection Access tab, issue and confirm that person's identity link. Then send
a fresh request. Unlinked people, bots and the technical reader cannot start
work. Setup is complete only after an actual Agent reply is delivered.

## Conversations and interactions

The connection serves one Agent and one dedicated linear Talk conversation.
Authorized human messages start or continue the current task. `/status`, `/new`
and `/close` use the existing task controls.

Questions show numbered options and an opaque prompt reference. Reply with
`/answer REFERENCE.QUESTION_NUMBER ANSWER`; multiple-choice answers use
comma-separated numbers. Free text is accepted only where the canonical question
allows it. Each person's draft remains separate. For multiple questions, save
answers and send `/submit REFERENCE`. Ordinary confirmations use
`/answer REFERENCE accept` or `/answer REFERENCE reject REASON`. Governed actions
retain Workturn's existing approval flow. An expired prompt or another task's
reference cannot resolve the current interaction.

The first release does not transfer attachments or operate on Files or Calendar.
Those capabilities are not advertised by this connector.

## Delivery and recovery

Webhook authentication uses HMAC-SHA256 over the random header plus exact request
body. Outgoing Bot API signatures cover the random header plus **message text**,
as implemented by this deployed Talk version. These are distinct signing inputs.

A callback is acknowledged after its authenticated message and pending recovery
reference are durable in the company/endpoint-scoped SDK state. Bounded history
reconciliation sends normalized messages through the existing chat intake and
uniqueness constraints. Only successful admission advances the saved provider
cursor. The initial cursor starts at the room's current tail; old conversation
history is not imported as new work.

Catch-up runs on Workturn startup, explicit reconnect, or an authenticated Bot
callback. Transient failures leave a retry obligation in the shared scheduler;
settled connections do not poll. After an isolated network outage with no new
callback, select Reconnect to trigger catch-up. Messages already deleted or
expired in Nextcloud cannot be recovered unless their callback was retained.

Logical outgoing publications have stable `referenceId` values. An ambiguous
send is reconciled against history before another send. A result that cannot be
confirmed remains `delivery_unknown` for operator review, rather than being sent
again automatically. Identical text in different publications is not deduplicated.

The deployed Talk Bot API acknowledges a successful send with HTTP 201 and a
`null` OCS payload instead of returning the created message. Workturn therefore
confirms that acknowledgement by reading bounded room history for the
publication's stable `referenceId` before marking it published. If history does
not yet contain the bot message, the receipt stays uncertain and the publication
remains `delivery_unknown`; a later resolution checks history again instead of
sending a duplicate.

Pause stops new admission; reconnect retains the same instance, reader, Bot and
conversation identities. To change the identity or destination, create a new
connection. Credential rotation must preserve those identities.

## Removal

```sh
node scripts/nextcloud-local/cleanup.mjs
```

Cleanup archives the recorded Workturn connection, uninstalls its recorded Bot,
disables its dedicated reader, and stops its dedicated callback service. It
preserves conversation history and existing employee accounts. Deleting history
or employee data is not part of cleanup.

## Sources and artwork

- [Official Bot API](https://nextcloud-talk.readthedocs.io/en/stable/bots/)
- [Official history API](https://nextcloud-talk.readthedocs.io/en/stable/chat/)
- [Official OCC commands](https://nextcloud-talk.readthedocs.io/en/stable/occ/)

The light and dark Talk SVG artwork is copied unchanged from the signed local
Talk 24.0.8 distribution's `img/app.svg` and `img/app-dark.svg`, respectively.
Provenance checked on 2026-11-17; the vendor source is
[nextcloud/spreed](https://github.com/nextcloud/spreed).
