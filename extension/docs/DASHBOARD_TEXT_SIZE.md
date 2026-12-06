# Dashboard text-size controls (v0.1.0 development)
- Header A− / A+ change dashboard interface typography in 10% increments, 80–140%. Reset restores 100%. The preference is stored under dashboardTextSize in chrome.storage.local, separate from website profiles.
- Profiles & reading → Website text size: A− / A+ adjust the existing slider by five percentage points, bounded at 75–175%. Apply changes saves and applies the website profile as before.
- The minimal popup is unchanged. No additional permissions or dependencies.
- Verification: 40 existing unit tests passed; the minimal-dashboard Chromium fixture with mocked Chrome APIs passed, including new text-size controls, bounds, saved preference reinitialization and header overflow checks at 420, 700 and 1200 px in both modes. Native Chrome installation not verified.
