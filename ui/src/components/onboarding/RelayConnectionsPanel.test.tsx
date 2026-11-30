// @vitest-environment jsdom

import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock("@/api/ai-connections", () => ({ aiConnectionsApi: { list: api.list } }));
vi.mock("./OnboardingGatewaySetup", () => ({ OnboardingGatewaySetup: () => null }));

import { RelayConnectionsPanel } from "./RelayConnectionsPanel";

const relayConnection = {
  id: "saved-relay",
  grantId: "saved-grant",
  companyId: "company",
  name: "My relay",
  provider: "openai",
  method: "api_key",
  ownership: "personal",
  ownerUserId: "user-1",
  isDefault: false,
  status: "connected",
  routing: {
    kind: "gateway",
    protocol: "responses",
    auth: "bearer",
    baseUrl: "https://relay.example.test/v1",
    models: [{ id: "relay-model" }],
  },
} as const;

async function settle() {
  for (let i = 0; i < 8; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    flushSync(() => {});
  }
}

let root: Root;
let container: HTMLDivElement;
let client: QueryClient;

beforeEach(() => {
  vi.resetAllMocks();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
});

afterEach(() => {
  flushSync(() => root.unmount());
  client.clear();
  document.body.innerHTML = "";
});

function render(node: React.ReactNode) {
  flushSync(() =>
    root.render(<QueryClientProvider client={client}>{node}</QueryClientProvider>),
  );
}

describe("RelayConnectionsPanel", () => {
  it("selects a saved relay connection for a compatible adapter", async () => {
    api.list.mockResolvedValue({ connections: [relayConnection] });
    const onSelect = vi.fn();
    render(
      <RelayConnectionsPanel
        companyId="company"
        adapterType="codex_local"
        availableAdapterTypes={["codex_local"]}
        onSelect={onSelect}
      />,
    );
    await settle();

    expect(container.textContent).toContain("Codex · Responses");
    const saved = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "My relay",
    );
    expect(saved).toBeTruthy();
    flushSync(() => saved!.click());

    expect(onSelect).toHaveBeenCalledWith({
      companyId: "company",
      adapterType: "codex_local",
      protocol: "responses",
      binding: {
        provider: "openai",
        method: "api_key",
        mode: "delegated",
        connectionId: "saved-relay",
        grantId: "saved-grant",
      },
    });
  });

  it("hides relay connections for adapters that are not available", async () => {
    api.list.mockResolvedValue({ connections: [relayConnection] });
    render(
      <RelayConnectionsPanel
        companyId="company"
        adapterType="claude_local"
        availableAdapterTypes={["claude_local"]}
        onSelect={() => {}}
      />,
    );
    await settle();

    expect(container.textContent).toContain("Incompatible relay connections are hidden.");
  });

  it("explains when no adapter can use relay", async () => {
    api.list.mockResolvedValue({ connections: [] });
    render(
      <RelayConnectionsPanel
        companyId="company"
        adapterType="codex_local"
        availableAdapterTypes={[]}
        onSelect={() => {}}
      />,
    );
    await settle();

    expect(container.textContent).toContain(
      "Relay requires Claude or Codex to be available on this instance.",
    );
  });
});
