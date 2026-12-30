const STORAGE_KEY = "traveltour_mock_user";

export const MOCK_USERS = {
  admin: {
    id: 1,
    username: "admin",
    fullName: "Quản trị viên",
    role: "Admin",
  },
  client: {
    id: 2,
    username: "client",
    fullName: "Khách hàng",
    role: "Client",
  },
};

export function loginMock(username, password) {
  const normalized = username.trim().toLowerCase();
  const account = normalized === "admin"
    ? MOCK_USERS.admin
    : normalized === "client"
      ? MOCK_USERS.client
      : null;

  if (!account || password !== "123456") {
    return null;
  }

  if (typeof localStorage !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(account));
  }
  return account;
}

export function getCurrentUser() {
  if (typeof localStorage === "undefined") return null;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function logoutMock() {
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
  }
}
