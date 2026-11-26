import { describe, expect, it } from "vitest";
import { createSessionToken, roleForPin, roleFromSessionToken, SESSION_MAX_AGE_S } from "./access";

const env = { editorPin: "482913", viewerPin: "105577", secret: "test-secret-that-is-long-enough" };
const now = 1_800_000_000_000;

describe("roleForPin", () => {
  it("maps each PIN to its role", () => {
    expect(roleForPin("482913", env)).toBe("editor");
    expect(roleForPin("105577", env)).toBe("viewer");
  });

  it("rejects wrong, empty and prefix PINs", () => {
    expect(roleForPin("000000", env)).toBeNull();
    expect(roleForPin("", env)).toBeNull();
    expect(roleForPin("4829", env)).toBeNull();
  });

  it("has no viewer role when the viewer PIN is unset", () => {
    expect(roleForPin("105577", { ...env, viewerPin: undefined })).toBeNull();
    expect(roleForPin("", { ...env, viewerPin: "" })).toBeNull();
  });
});

describe("session tokens", () => {
  it("round-trips the role", () => {
    expect(roleFromSessionToken(createSessionToken("editor", now, env)!, now, env)).toBe("editor");
    expect(roleFromSessionToken(createSessionToken("viewer", now, env)!, now, env)).toBe("viewer");
  });

  it("expires after the max age", () => {
    const token = createSessionToken("editor", now, env)!;
    expect(roleFromSessionToken(token, now + (SESSION_MAX_AGE_S - 1) * 1000, env)).toBe("editor");
    expect(roleFromSessionToken(token, now + SESSION_MAX_AGE_S * 1000, env)).toBeNull();
  });

  it("rejects a viewer token edited to claim editor", () => {
    const [, exp, sig] = createSessionToken("viewer", now, env)!.split(".");
    expect(roleFromSessionToken(`editor.${exp}.${sig}`, now, env)).toBeNull();
  });

  it("rejects an extended expiry", () => {
    const [role, exp, sig] = createSessionToken("editor", now, env)!.split(".");
    expect(roleFromSessionToken(`${role}.${Number(exp) + 999999}.${sig}`, now, env)).toBeNull();
  });

  it("is invalidated by changing the PIN or the secret", () => {
    const token = createSessionToken("editor", now, env)!;
    expect(roleFromSessionToken(token, now, { ...env, editorPin: "999999" })).toBeNull();
    expect(roleFromSessionToken(token, now, { ...env, secret: "another-secret" })).toBeNull();
  });

  it("is not issued without a secret", () => {
    expect(createSessionToken("editor", now, { ...env, secret: undefined })).toBeNull();
  });

  it("rejects garbage", () => {
    expect(roleFromSessionToken(undefined, now, env)).toBeNull();
    expect(roleFromSessionToken("", now, env)).toBeNull();
    expect(roleFromSessionToken("admin.1.x", now, env)).toBeNull();
    expect(roleFromSessionToken("editor.notanumber.x", now, env)).toBeNull();
  });
});
