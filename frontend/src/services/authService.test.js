import { beforeEach, describe, expect, it } from "vitest";
import { getCurrentUser, loginMock, logoutMock } from "./authService.js";

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key),
  clear: () => storage.clear(),
};

describe("mock authentication", () => {
  beforeEach(() => localStorage.clear());

  it("logs in the admin role", () => {
    const user = loginMock("ADMIN", "123456");
    expect(user.role).toBe("Admin");
    expect(getCurrentUser().username).toBe("admin");
  });

  it("logs in the client role", () => {
    const user = loginMock("client", "123456");
    expect(user.role).toBe("Client");
  });

  it("rejects invalid credentials", () => {
    expect(loginMock("admin", "wrong")).toBeNull();
  });

  it("clears the mock session", () => {
    loginMock("client", "123456");
    logoutMock();
    expect(getCurrentUser()).toBeNull();
  });
});
