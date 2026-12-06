# Popup size fix — v0.1.0 development
The prior popup used max-width:100vw and max-height:100vh, which can tie intrinsic sizing to Chrome's provisional popup viewport. The new popup root and body explicitly request 420 x 580 CSS pixels, below Chrome's standard maximum popup size. The settings page is unchanged. Header, footer and five-tab navigation do not shrink; the main region scrolls independently. Browser zoom and OS display scaling can affect physical dimensions.

Verified: 30 Node unit tests, five-tab fixture at 420/440/480px in both themes, and intrinsic size regression with a provisional 180x300px viewport. Browser fixtures are not native Chrome action-popup tests. Native installed-extension sizing remains to be confirmed.
