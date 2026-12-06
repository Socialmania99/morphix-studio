# uBlock Origin archive analysis and WebMorph adaptation

Inspected user-supplied uBlock0_1.77.5b8.chromium.zip. The manifest declares MV2, background.html, webRequest and webRequestBlocking, and document-start all-frame content scripts. The archive includes GPL v3 LICENSE.txt. No uBO implementation files, filter-list text or assets have been copied into WebMorph.

| Archive source | Observed mechanism | WebMorph adaptation |
|---|---|---|
| js/traffic.js | Request and response-header hooks, static match calls, session firewall evaluation | MV3 declarativeNetRequest browser-side blocking |
| js/static-net-filtering.js | Token hashes, filter units and trie-based matching | Browser DNR domain-anchor matching, not the same trie implementation |
| js/dynamic-net-filtering.js | Dynamic firewall rules | Basic global third-party and category toggles, trusted-site exceptions |
| js/cosmetic-filtering.js | Generic and hostname-specific selector indexes | Small independent generic selector set, optional permission |
| js/static-dnr-filtering.js | Conversion to declarative rule conditions/actions | Independent limited domain rule compiler |
| js/static-filtering-parser.js | Extended filter syntax | Only bare domains and simple ||domain^ rules accepted |
| js/scriptlet-filtering.js, js/redirect-engine.js, js/httpheader-filtering.js | Scriptlets, redirects, header filters | Not implemented |
| assets/thirdparties/easylist | EasyList and EasyPrivacy text lists | Not bundled; user can import supported subset from a local file |
| js/logger.js | Filtering log | Not implemented |

The included starter categories total 32 hand-selected domains. Blocking is off by default. The new declarativeNetRequest permission may produce a Chrome warning. Optional cosmetic filtering requests HTTP/HTTPS access. Network filtering is separate from visual customization and its emergency pause. Trusted sites exempt this blocker's rules, not other extensions. Navigation blocking is explicitly opt-in. Rule cap: 5000 total, including trust and navigation rules; import rejects/omits unsupported rules and reports omissions. There is no full EasyList compatibility, remote update service, anti-adblock circumvention, per-request logger, arbitrary scriptlets or guarantee of blocking every ad. First-party ads and service-worker-served content may evade these rules. Cosmetic filters are heuristic and may hide legitimate elements; turn them off or trust a site if necessary. Refresh after settings changes. Native extension operation is not verified; browser settings fixtures mock Chrome APIs. Chrome reference: https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest
