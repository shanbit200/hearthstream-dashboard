import { repo } from "@/lib/data";
import { asUser, fail, ok } from "@/lib/mobile-api";

/** Deletes the caller's own account. App stores require this in the app. */
export async function DELETE() {
  return asUser(async (user) => {
    try {
      await repo.deleteAccount(user.id);
    } catch (e) {
      const message = e instanceof Error ? e.message : "";
      if (/only admin/i.test(message)) return fail(409, message);
      throw e;
    }
    return ok({ deleted: true });
  });
}
