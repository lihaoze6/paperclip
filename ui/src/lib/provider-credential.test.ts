import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { secretsApi } from "../api/secrets";
import { storeOrganizationApiKey, storeProviderApiKey } from "./provider-credential";

vi.mock("../api/secrets", () => ({ secretsApi: {
  create: vi.fn(), remove: vi.fn(), createUserSecretDefinition: vi.fn(),
  createMyUserSecret: vi.fn(), removeUserSecretDefinition: vi.fn(),
} }));

beforeEach(() => {
  vi.resetAllMocks();
  const webCrypto = globalThis.crypto;
  vi.stubGlobal("crypto", { getRandomValues: webCrypto.getRandomValues.bind(webCrypto) });
});
afterEach(() => { vi.unstubAllGlobals(); });

const scopedKey = /^OPENAI_API_KEY\.setup\.[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe("provider credentials on plain HTTP", () => {
  it("creates distinct organization records without rotating an existing key", async () => {
    vi.mocked(secretsApi.create).mockResolvedValue({ id: "new-secret" } as never);
    const first = await storeOrganizationApiKey("company", "OPENAI_API_KEY", " test-key ");
    await storeOrganizationApiKey("company", "OPENAI_API_KEY", "another-key");
    const calls = vi.mocked(secretsApi.create).mock.calls;
    expect(calls[0]).toEqual(["company", expect.objectContaining({ key: expect.stringMatching(scopedKey), value: "test-key" })]);
    expect(calls[1][1].key).not.toBe(calls[0][1].key);
    expect(first.binding).toEqual({ type: "secret_ref", secretId: "new-secret", version: "latest" });
    await first.remove();
    expect(secretsApi.remove).toHaveBeenCalledWith("new-secret");
  });

  it("keeps personal credentials under their generated definition", async () => {
    vi.mocked(secretsApi.createUserSecretDefinition).mockResolvedValue({ id: "definition" } as never);
    const result = await storeProviderApiKey("company", "OPENAI_API_KEY", " test-key ");
    const definition = vi.mocked(secretsApi.createUserSecretDefinition).mock.calls[0][1];
    expect(definition.key).toMatch(scopedKey);
    expect(secretsApi.createMyUserSecret).toHaveBeenCalledWith("company", { definitionId: "definition", definitionKey: definition.key, value: "test-key" });
    expect(result.binding).toEqual({ type: "user_secret_ref", key: definition.key, version: "latest" });
  });

  it("removes only the newly created definition if storing the credential fails", async () => {
    vi.mocked(secretsApi.createUserSecretDefinition).mockResolvedValue({ id: "definition" } as never);
    vi.mocked(secretsApi.createMyUserSecret).mockRejectedValue(new Error("Credential could not be saved"));
    await expect(storeProviderApiKey("company", "OPENAI_API_KEY", "test-key")).rejects.toThrow("Credential could not be saved");
    expect(secretsApi.removeUserSecretDefinition).toHaveBeenCalledExactlyOnceWith("company", "definition");
    expect(secretsApi.remove).not.toHaveBeenCalled();
  });
});
