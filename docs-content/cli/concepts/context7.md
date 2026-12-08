
# Context7 in the workflow

During tutorial [03](/docs/getting-started/03-trabalhando-com-ia), the AI
was writing the slot-confirmation integration with the payment gateway. It
needed the gateway's CURRENT API, not the API from when its model was
trained. A model only knows the world up to its training cutoff, and APIs
move faster than that. That gap is what the Context7 integration exists
for.

## The trigger

The operation rule lives at `profile/context7.md` in the config (the shelf
of [profile](/docs/concepts/profile)). The rule is short.

**BEFORE answering about a library/framework/SDK/API/CLI/cloud, the agent
consults Context7**. Context7 is a documentation service the agent
reaches through MCP (Model Context Protocol, the standard way an agent
calls external tools). The agent resolves the library ID and fetches the
current documentation through the MCP tool. Model memory ages; the
source's documentation doesn't.

## How the kit delivers it

The kit (the CLI plus the components it installs) wires the integration
at install time. The `golmet install` wizard registers the Context7 MCP
tool in the engine, your agentic tool (OpenCode and friends), and the
catalog marks the integration. The guided setup (`gm-setup`, optional)
validates it with a smoke test. The API key is optional (free at
context7.com) and lives in the instance's `profile/`, never in the repo.

## The boundary

Context7 is public documentation research, and the boundary protects your
product data. The org, tokens and requirements never go into the query.
In MeuApp, the AI looked up how the gateway confirms payments. HOW MeuApp
confirms the slot is in RN-001. One is the world's API, the other is your
product's rule.
