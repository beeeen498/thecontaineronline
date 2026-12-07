// ─── Draft clean-up route is locked ───────────────────────────
// Only Vercel's daily job (with CRON_SECRET) may run it. Anyone else
// gets refused, and nothing is deleted.
import { test, expect, apiRequest } from "./fixtures";

test("the clean-up refuses requests without the secret", async ({ page, isMobile }) => {
  test.skip(isMobile, "same response at every screen size");
  const request = await apiRequest(page);
  for (const headers of [{}, { authorization: "Bearer wrong-secret" }]) {
    const res = await request.get("/api/cron/cleanup-drafts", { headers });
    // 401 = locked; 503 = CRON_SECRET not set here (e.g. local build)
    expect([401, 503]).toContain(res.status());
  }
});
