import bcrypt from "bcryptjs";
import store from "./store";

const SALT_ROUNDS = 12;

export async function login(username: string, password: string) {
  const users = store.get("users");
  const user = users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase(),
  );

  if (!user) {
    return { ok: false, error: "Invalid username or password" };
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return { ok: false, error: "Invalid username or password" };
  }

  return { ok: true, role: user.role };
}

export async function createUser(
  username: string,
  password: string,
  role: "admin" | "operator",
) {
  const users = store.get("users");

  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    return { ok: false, error: "Username already exists" };
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  users.push({
    id: crypto.randomUUID(),
    username,
    passwordHash,
    role,
  });

  store.set("users", users);
  return { ok: true };
}

export function hasUsers(): boolean {
  return store.get("users").length > 0;
}
