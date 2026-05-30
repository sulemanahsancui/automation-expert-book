---
number: 2
title: "Browser Fingerprinting: The Complete Deep Dive"
description: "Every signal a website collects about your browser — navigator, canvas, WebGL, audio, fonts, screen, and 20+ more — with code to detect and neutralize each one."
tags: ["Browser"]
status: published
readTime: 35
date: "2026-05-30"
---

## 2.1 What Is Browser Fingerprinting?

In Chapter 1 we saw that bot detection works across four layers. Layer 2 — the Browser Layer — is where the most sophisticated detection happens.

Browser fingerprinting is the practice of collecting dozens of small pieces of information about your browser and combining them into a single unique identifier — your **fingerprint**. No cookies, no login, no IP address needed.

> **NOTE:** A browser fingerprint is like a human fingerprint — no two are exactly alike. The goal of detection is to ask: "Does this fingerprint match a known real browser, or does it look artificial?"

The scary part? The average browser exposes **over 100 trackable signals** to any website that asks. Let's go through every major one — and learn how to neutralize it.

---

## 2.2 The Complete Fingerprint Surface

Here is a map of everything that gets collected:

```
Browser Fingerprint
├── JavaScript / Navigator API
│   ├── navigator.webdriver          ← #1 bot detector
│   ├── navigator.userAgent
│   ├── navigator.platform
│   ├── navigator.plugins
│   ├── navigator.languages
│   ├── navigator.hardwareConcurrency
│   ├── navigator.deviceMemory
│   ├── navigator.vendor
│   └── navigator.connection
├── Rendering Fingerprints
│   ├── Canvas 2D fingerprint
│   ├── WebGL fingerprint
│   └── CSS rendering fingerprint
├── Audio Fingerprint
│   └── AudioContext oscillator hash
├── Screen & Display
│   ├── screen.width / height
│   ├── window.devicePixelRatio
│   ├── screen.colorDepth
│   └── window.outerWidth/Height
├── Time & Locale
│   ├── Timezone (Intl.DateTimeFormat)
│   └── Date/time format
├── Fonts
│   └── Installed system fonts list
├── Features & APIs
│   ├── Permissions API
│   ├── Battery API
│   ├── WebRTC (local IP leak)
│   └── CSS media queries
└── Behavioral (Layer 3)
    ├── Mouse movement
    ├── Keystroke dynamics
    └── Scroll behavior
```

---

## 2.3 Signal #1 — navigator.webdriver

This is the most important signal. It is a flag that browsers set to `true` when being controlled by automation software (WebDriver protocol). Playwright, Selenium, and Puppeteer all set this by default.

```javascript
// Any bot detection script runs this first:
if (navigator.webdriver === true) {
    // Block immediately. This is 100% automation.
}
```

**Score impact: CRITICAL — instant block on any serious site.**

### How to fix it

```python
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context()

    # Patch BEFORE the page loads
    context.add_init_script("""
        Object.defineProperty(navigator, 'webdriver', {
            get: () => undefined,
            configurable: true
        })
    """)

    page = context.new_page()
    page.goto("https://example.com")

    # Verify the fix:
    result = page.evaluate("navigator.webdriver")
    print(result)  # Should print: None (undefined in JS)
```

> **TIP:** Always use `add_init_script` — not `evaluate` after page load. The init script runs before any page JavaScript, so the patch is in place before detection scripts run.

---

## 2.4 Signal #2 — User Agent

The `navigator.userAgent` string identifies your browser and OS. But here is the trap most engineers fall into:

> **WARNING:** Changing your User-Agent string without changing your actual browser behavior makes things WORSE. You create a mismatch — your UA says "Chrome 120 on Windows" but your TLS fingerprint, canvas hash, and navigator properties say "headless Linux bot". That mismatch is a very strong bot signal.

**The golden rule: your User-Agent must match everything else.**

```python
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch()

    # Set a consistent, realistic context
    context = browser.new_context(
        user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        viewport={"width": 1920, "height": 1080},
        locale="en-US",
        timezone_id="America/New_York",
    )
    page = context.new_page()
```

**What sites cross-check against your UA:**

| UA Claims | What Gets Checked |
|---|---|
| Windows OS | `navigator.platform` should be `"Win32"` |
| Chrome 120 | TLS/JA3 fingerprint should match Chrome 120 |
| Desktop | `screen.width` should be ≥ 1024 |
| en-US language | `navigator.languages` should include `"en-US"` |

---

## 2.5 Signal #3 — navigator.plugins

Real browsers have plugins — at minimum a PDF viewer. Headless browsers have zero.

```javascript
// Real Chrome: navigator.plugins.length = 3
// (PDF Viewer, Chrome PDF Viewer, Native Client)

// Headless Chrome: navigator.plugins.length = 0
// ← Immediate bot signal
```

### How to fix it

```python
context.add_init_script("""
    // Fake the plugins array to look like real Chrome
    const makePlugin = (name, filename, description, mimeTypes) => {
        const plugin = { name, filename, description, length: mimeTypes.length }
        mimeTypes.forEach((mt, i) => { plugin[i] = mt })
        return plugin
    }

    const plugins = [
        makePlugin(
            'PDF Viewer', 'internal-pdf-viewer',
            'Portable Document Format',
            [{ type: 'application/pdf', suffixes: 'pdf' }]
        ),
        makePlugin(
            'Chrome PDF Viewer', 'internal-pdf-viewer',
            'Portable Document Format',
            [{ type: 'application/pdf', suffixes: 'pdf' }]
        ),
    ]

    Object.defineProperty(navigator, 'plugins', {
        get: () => plugins,
    })
    Object.defineProperty(navigator, 'mimeTypes', {
        get: () => plugins.flatMap(p => Object.values(p).filter(v => v?.type)),
    })
""")
```

---

## 2.6 Signal #4 — Canvas Fingerprint

This is one of the most powerful fingerprinting techniques because it is nearly impossible to perfectly fake.

### How it works

```javascript
function getCanvasFingerprint() {
    const canvas = document.createElement('canvas')
    canvas.width = 200
    canvas.height = 50
    const ctx = canvas.getContext('2d')

    // Draw text with special characters and emoji
    ctx.textBaseline = 'top'
    ctx.font = "14px 'Arial'"
    ctx.fillStyle = '#f60'
    ctx.fillRect(125, 1, 62, 20)
    ctx.fillStyle = '#069'
    ctx.fillText('Hello, world! 🌍', 2, 15)
    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)'
    ctx.fillText('Hello, world! 🌍', 4, 17)

    // The pixel data is unique per GPU + font rendering engine
    return canvas.toDataURL()
}
```

The resulting PNG image is slightly different on every real machine due to GPU rendering differences, sub-pixel antialiasing, and installed fonts. Detection systems maintain databases of known hashes.

**Known headless Chrome canvas hash:** `data:image/png;base64,iVBORw0KGgo...` (well-known, blacklisted)

### How to fix it — add noise

```python
context.add_init_script("""
    const originalGetContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        const ctx = originalGetContext.call(this, type, ...args)
        if (type === '2d') {
            const originalFillText = ctx.fillText.bind(ctx)
            ctx.fillText = function(...args) {
                // Add sub-pixel noise before each draw
                ctx.save()
                ctx.translate(
                    Math.random() * 0.1 - 0.05,
                    Math.random() * 0.1 - 0.05
                )
                originalFillText(...args)
                ctx.restore()
            }
        }
        return ctx
    }
""")
```

> **NOTE:** The noise must be tiny (< 0.1 pixels) so the text still looks normal to humans but the pixel hash is different. This prevents hash-based blacklisting.

---

## 2.7 Signal #5 — WebGL Fingerprint

WebGL exposes your GPU model directly through JavaScript. A headless Chrome on a server will report a software renderer — a dead giveaway.

```javascript
const gl = document.createElement('canvas').getContext('webgl')
const info = gl.getExtension('WEBGL_debug_renderer_info')

console.log(gl.getParameter(info.UNMASKED_VENDOR_WEBGL))
// Real:     "Google Inc. (Intel)"
// Headless: "Google SwiftShader"  ← instantly flagged

console.log(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
// Real:     "ANGLE (Intel, Intel(R) Iris(R) Xe Graphics, OpenGL 4.1)"
// Headless: "Google SwiftShader"  ← instantly flagged
```

### How to fix it

```python
context.add_init_script("""
    const getParameter = WebGLRenderingContext.prototype.getParameter
    WebGLRenderingContext.prototype.getParameter = function(parameter) {
        // UNMASKED_VENDOR_WEBGL = 37445
        if (parameter === 37445) return 'Google Inc. (Intel)'
        // UNMASKED_RENDERER_WEBGL = 37446
        if (parameter === 37446) return 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)'
        return getParameter.call(this, parameter)
    }
""")
```

> **TIP:** Pick a renderer string that matches real hardware. The one above is from a common Intel laptop — very believable. Don't use a high-end GPU renderer on a cheap proxy IP; the mismatch can be detected.

---

## 2.8 Signal #6 — Audio Fingerprint

Less known but very effective. The AudioContext API processes sound differently on every device due to hardware differences in the audio stack.

### How it works

```javascript
function getAudioFingerprint() {
    const ctx = new AudioContext()
    const oscillator = ctx.createOscillator()
    const analyser = ctx.createAnalyser()
    const gain = ctx.createGain()
    const dest = ctx.createMediaStreamDestination()

    oscillator.type = 'triangle'
    oscillator.frequency.value = 10000
    gain.gain.value = 0          // silent but still processed
    oscillator.connect(analyser)
    analyser.connect(gain)
    gain.connect(dest)
    oscillator.start(0)

    const frequencyData = new Float32Array(analyser.frequencyBinCount)
    analyser.getFloatFrequencyData(frequencyData)

    // The exact float values are unique per audio hardware
    return frequencyData.slice(0, 30).reduce((a, b) => a + Math.abs(b), 0)
}
```

### How to fix it

```python
context.add_init_script("""
    const originalGetFloatFrequencyData = AnalyserNode.prototype.getFloatFrequencyData
    AnalyserNode.prototype.getFloatFrequencyData = function(array) {
        originalGetFloatFrequencyData.call(this, array)
        // Add tiny consistent noise
        for (let i = 0; i < array.length; i++) {
            array[i] += Math.random() * 0.0001
        }
    }
""")
```

---

## 2.9 Signal #7 — Screen & Window Properties

Sites check screen properties and look for inconsistencies that reveal automation.

```javascript
// Things that get checked:
screen.width          // Should match viewport
screen.height
screen.availWidth     // Should be slightly less than screen.height (taskbar)
screen.availHeight
screen.colorDepth     // Should be 24 (real monitors)
screen.pixelDepth     // Should be 24
window.devicePixelRatio  // 1 on regular, 2 on Retina displays
window.outerWidth     // Should equal or exceed innerWidth
window.outerHeight    // Should exceed innerHeight (browser chrome)
```

**Common bot tells:**

```javascript
// Bot: outerWidth === innerWidth (no browser chrome around the viewport)
window.outerWidth === window.innerWidth  // true on headless = bot

// Bot: screen.height === viewport height (no OS taskbar)
screen.availHeight === screen.height     // true on headless = bot

// Bot: colorDepth of 0 or 1 (no real monitor)
screen.colorDepth === 0                 // headless default sometimes
```

### How to fix it

```python
context = browser.new_context(
    viewport={"width": 1366, "height": 768},
)

context.add_init_script("""
    Object.defineProperty(screen, 'availHeight', { get: () => 728 })  // -40 for taskbar
    Object.defineProperty(screen, 'availWidth',  { get: () => 1366 })
    Object.defineProperty(screen, 'colorDepth',  { get: () => 24 })
    Object.defineProperty(screen, 'pixelDepth',  { get: () => 24 })
    Object.defineProperty(window, 'outerWidth',  { get: () => 1366 })
    Object.defineProperty(window, 'outerHeight', { get: () => 728 })
""")
```

---

## 2.10 Signal #8 — Font Enumeration

Installed fonts are a strong identifier because every operating system + user installation has a slightly different set. Sites detect fonts by measuring text rendering width.

```javascript
function detectFont(fontName) {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const baseline = '72px monospace'  // known width
    ctx.font = baseline
    const baseWidth = ctx.measureText('mmmmmmmmm').width

    ctx.font = `72px '${fontName}', monospace`
    const testWidth = ctx.measureText('mmmmmmmmm').width

    return testWidth !== baseWidth  // font exists if widths differ
}

// A headless Linux container has very few fonts:
// - DejaVu Sans, Liberation Sans, etc.
// A real Windows user has 200+ fonts
```

**The fix:** Run Chrome with a real OS's font set, or use a cloud browser service that provides real machine environments.

---

## 2.11 Signal #9 — Timezone & Locale

Mismatched timezone is a surprisingly common bot tell.

```javascript
// Site checks:
Intl.DateTimeFormat().resolvedOptions().timeZone
// → "America/New_York" (or whatever the browser is set to)

// Then cross-checks against:
// 1. Your IP geolocation timezone
// 2. Your Accept-Language header
// 3. navigator.language
```

**Example mismatch that gets flagged:**
- IP geolocates to New York → timezone should be `America/New_York`
- But your Playwright browser reports `UTC` (headless default)
- Accept-Language is `en-GB` but IP is in Pakistan
- → Risk score goes up significantly

### How to fix it

```python
context = browser.new_context(
    timezone_id="America/New_York",   # matches your proxy IP location
    locale="en-US",
)
```

> **WARNING:** Always match your timezone and locale to your proxy's geographic location. A residential Pakistan IP with `America/New_York` timezone is suspicious. A datacenter US IP with `Asia/Karachi` timezone is even more suspicious.

---

## 2.12 Signal #10 — WebRTC IP Leak

WebRTC (used for video calls) can reveal your real local IP address — even through a proxy or VPN. This is a critical privacy and anti-detection issue.

```javascript
// Detection scripts do this to find your real IP:
const pc = new RTCPeerConnection({ iceServers: [] })
pc.createDataChannel('')
pc.createOffer().then(offer => pc.setLocalDescription(offer))
pc.onicecandidate = (e) => {
    if (e.candidate) {
        // e.candidate.candidate contains your real local IP
        // e.g. "192.168.1.105" — reveals you're behind a proxy
        console.log(e.candidate.candidate)
    }
}
```

### How to fix it

```python
# Disable WebRTC in Playwright launch args
browser = p.chromium.launch(
    args=[
        '--disable-webrtc',
        '--disable-features=WebRtcHideLocalIpsWithMdns',
    ]
)
```

---

## 2.13 The Full Stealth Setup

Rather than patching each signal manually, use `playwright-stealth` which handles all of the above automatically:

```python
from playwright.sync_api import sync_playwright
from playwright_stealth import stealth_sync

with sync_playwright() as p:
    browser = p.chromium.launch(
        headless=False,          # Always use headed for high-security targets
        args=[
            '--disable-webrtc',
            '--disable-blink-features=AutomationControlled',
            '--no-first-run',
            '--no-default-browser-check',
        ]
    )

    context = browser.new_context(
        user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        viewport={"width": 1366, "height": 768},
        locale="en-US",
        timezone_id="America/New_York",
        color_scheme="light",
    )

    page = context.new_page()
    stealth_sync(page)           # Patches 20+ detection vectors

    page.goto("https://target.com")
```

---

## 2.14 How Scores Are Combined

Individual signals are weak. The combination is powerful.

Detection systems like **FingerprintJS Pro** and **CreepJS** compute a final trust score by:

1. Collecting all signals
2. Checking each against a database of known real browsers
3. Flagging inconsistencies (e.g., Chrome UA but Firefox canvas hash)
4. Weighting by signal reliability
5. Producing a single confidence score

```
Signal Reliability Weights (approximate):
  navigator.webdriver      → Weight: 10/10 (definitive)
  WebGL renderer           → Weight: 9/10  (very reliable)
  Canvas hash              → Weight: 8/10  (reliable)
  Audio fingerprint        → Weight: 7/10  (reliable)
  Plugin count             → Weight: 6/10  (common fix known)
  Screen properties        → Weight: 5/10  (easy to spoof)
  User-Agent               → Weight: 3/10  (trivially spoofed, low weight)
  IP reputation            → Weight: 9/10  (Layer 1, checked first)
```

This is why fixing `navigator.webdriver` alone is not enough — you need to pass all the high-weight signals.

---

## 2.15 Testing Your Fingerprint

Use these sites to audit your automation browser's fingerprint:

| Site | What it tests |
|---|---|
| `abrahamjuliot.github.io/creepjs/` | Full fingerprint + bot score |
| `browserleaks.com/canvas` | Canvas fingerprint specifically |
| `browserleaks.com/webgl` | WebGL fingerprint |
| `browserleaks.com/webrtc` | WebRTC IP leak check |
| `coveryourtracks.eff.org` | Overall uniqueness score |

---

## Chapter Exercise

**Exercise 2.1 — Build Your Stealth Profile**

Install the required libraries:

```bash
pip install playwright playwright-stealth
playwright install chromium
```

Run this audit script and record your scores:

```python
from playwright.sync_api import sync_playwright
from playwright_stealth import stealth_sync

SITES = [
    ("CreepJS",     "https://abrahamjuliot.github.io/creepjs/"),
    ("Canvas Leak", "https://browserleaks.com/canvas"),
    ("WebGL Leak",  "https://browserleaks.com/webgl"),
    ("WebRTC Leak", "https://browserleaks.com/webrtc"),
]

with sync_playwright() as p:
    browser = p.chromium.launch(
        headless=False,
        args=["--disable-webrtc", "--disable-blink-features=AutomationControlled"]
    )
    context = browser.new_context(
        user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        viewport={"width": 1366, "height": 768},
        locale="en-US",
        timezone_id="America/New_York",
    )
    page = context.new_page()
    stealth_sync(page)

    for name, url in SITES:
        print(f"\n--- Opening {name} ---")
        page.goto(url)
        input(f"Review {name}, then press Enter to continue...")

    browser.close()
```

**What to look for on CreepJS:**
- Your "bot likelihood" score (lower is better)
- Which signals are flagged in red
- Whether your canvas hash matches "known headless" hashes

**Report back:** Your score before stealth vs. after stealth, and which signals are still flagged.

---

> **EXERCISE:** Before next session — run the audit script above on both `headless=True` and `headless=False`. Compare the results. You will see dramatically different scores, and it will make clear exactly why we never use headless mode for high-security targets.

---

*End of Chapter 2*

---

*Next chapter: Traditional Bypass Techniques — proxies, stealth profiles, session management, and timing humanization at production scale.*
