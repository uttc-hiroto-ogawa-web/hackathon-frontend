import { isAdminUser } from "./role";

describe("isAdminUser", () => {
  it("管理運用者・管理閲覧者は管理者", () => {
    expect(isAdminUser({ admin_role: "operator" })).toBe(true);
    expect(isAdminUser({ admin_role: "viewer" })).toBe(true);
  });
  it("一般ユーザー・未ログインは管理者ではない", () => {
    expect(isAdminUser({ admin_role: "" })).toBe(false);
    expect(isAdminUser({})).toBe(false);
    expect(isAdminUser(null)).toBe(false);
    expect(isAdminUser(undefined)).toBe(false);
  });
});
