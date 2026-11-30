import { ApiError } from "@/api/api-error";
import { deleteAccount } from "@/api/endpoints/account";
import { reauthorizeWithApple } from "@/features/auth/services/social-auth";
import { supabase } from "@/features/auth/services/supabase-client";
import { deleteAccountAndSignOut, hasAppleIdentity } from "@/features/profile/services/delete-account";

jest.mock("@/api/endpoints/account", () => ({ deleteAccount: jest.fn() }));
jest.mock("@/features/auth/services/social-auth", () => ({ reauthorizeWithApple: jest.fn() }));
jest.mock("@/features/auth/services/supabase-client", () => ({
  supabase: { auth: { getSession: jest.fn(), signOut: jest.fn() } },
}));

const mockDelete = jest.mocked(deleteAccount);
const mockReauth = jest.mocked(reauthorizeWithApple);
const mockGetSession = jest.mocked(supabase.auth.getSession);
const mockSignOut = jest.mocked(supabase.auth.signOut);

const REAUTH_TEXT = "Your account uses Sign in with Apple. Delete it from the ChessVolt iOS app.";
const reauthRequired = () => new ApiError(REAUTH_TEXT, 400, "apple_reauth_required");

function signInAs(providers: string[]) {
  const user = {
    identities: providers.map((provider) => ({ provider })),
    app_metadata: { providers },
  };
  mockGetSession.mockResolvedValue({ data: { session: { user } }, error: null } as never);
}

beforeEach(() => {
  jest.resetAllMocks();
  mockDelete.mockResolvedValue({ deleted: true });
  mockSignOut.mockResolvedValue({ error: null });
});

describe("hasAppleIdentity", () => {
  it("reads identities and app_metadata.providers", () => {
    expect(hasAppleIdentity(null)).toBe(false);
    expect(hasAppleIdentity({ identities: [{ provider: "google" }] } as never)).toBe(false);
    expect(hasAppleIdentity({ identities: [{ provider: "apple" }] } as never)).toBe(true);
    expect(hasAppleIdentity({ identities: [], app_metadata: { providers: ["email", "apple"] } } as never)).toBe(true);
  });
});

describe("deleteAccountAndSignOut", () => {
  it("deletes without a body and signs out when the account has no Apple identity", async () => {
    signInAs(["email"]);
    await expect(deleteAccountAndSignOut()).resolves.toEqual({ ok: true });
    expect(mockReauth).not.toHaveBeenCalled();
    expect(mockDelete).toHaveBeenCalledWith(undefined);
    expect(mockSignOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("asks Apple for a code right before deleting an Apple account", async () => {
    signInAs(["apple"]);
    mockReauth.mockResolvedValue({ ok: true, authorizationCode: "code-1" });
    await expect(deleteAccountAndSignOut()).resolves.toEqual({ ok: true });
    expect(mockDelete).toHaveBeenCalledTimes(1);
    expect(mockDelete).toHaveBeenCalledWith({ appleAuthorizationCode: "code-1" });
    expect(mockReauth.mock.invocationCallOrder[0]).toBeLessThan(mockDelete.mock.invocationCallOrder[0]);
  });

  it("cancels the deletion when the Apple sheet is cancelled", async () => {
    signInAs(["apple"]);
    mockReauth.mockResolvedValue({ ok: false, cancelled: true });
    await expect(deleteAccountAndSignOut()).resolves.toEqual({ ok: false, cancelled: true });
    expect(mockDelete).not.toHaveBeenCalled();
    expect(mockSignOut).not.toHaveBeenCalled();
  });

  it("re-authorizes and retries on apple_reauth_required", async () => {
    signInAs(["google"]);
    mockDelete.mockRejectedValueOnce(reauthRequired()).mockResolvedValueOnce({ deleted: true });
    mockReauth.mockResolvedValue({ ok: true, authorizationCode: "code-2" });
    await expect(deleteAccountAndSignOut()).resolves.toEqual({ ok: true });
    expect(mockDelete).toHaveBeenNthCalledWith(1, undefined);
    expect(mockDelete).toHaveBeenNthCalledWith(2, { appleAuthorizationCode: "code-2" });
    expect(mockSignOut).toHaveBeenCalled();
  });

  it("cancels when the user dismisses the Apple sheet after apple_reauth_required", async () => {
    signInAs(["google"]);
    mockDelete.mockRejectedValueOnce(reauthRequired());
    mockReauth.mockResolvedValue({ ok: false, cancelled: true });
    await expect(deleteAccountAndSignOut()).resolves.toEqual({ ok: false, cancelled: true });
    expect(mockDelete).toHaveBeenCalledTimes(1);
  });

  it("never shows the server's apple_reauth_required text", async () => {
    signInAs(["apple"]);
    mockReauth.mockResolvedValue({ ok: true, authorizationCode: "code-3" });
    mockDelete.mockRejectedValue(reauthRequired());
    const result = await deleteAccountAndSignOut();
    expect(result).toEqual({ ok: false, error: "Could not delete your account. Please try again." });
    expect(mockDelete).toHaveBeenCalledTimes(1);
    expect(mockSignOut).not.toHaveBeenCalled();
  });

  it("shows the server message for other errors, decided by code", async () => {
    signInAs(["email"]);
    const message = "Admin accounts cannot be deleted. Remove the admin role from this account first.";
    mockDelete.mockRejectedValue(new ApiError(message, 403, "admin_account"));
    await expect(deleteAccountAndSignOut()).resolves.toEqual({ ok: false, error: message });
    expect(mockReauth).not.toHaveBeenCalled();
  });
});
