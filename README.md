# Aquatic Pool Services

Marketing website for **Aquatic Pool Services** — pool cleaning, maintenance, and repair across Southwest Florida.

- **Live site:** https://btabiado.github.io/aquatic-pool-services/
- **Phone:** (239) 357-6622

## Stack
Static site — plain HTML/CSS/JS, no build step. Deployed via GitHub Pages.

```
index.html     # page
styles.css     # styling
app.js         # nav, scroll reveals, lightbox, quote form
images/        # web-optimized photos
```

## Editing content
- Phone number lives in `index.html` (`tel:`/`sms:` links and visible text).
- Contact email lives in `index.html` and `app.js` (`BUSINESS_EMAIL`).
- Service-area cities: the `#area` section in `index.html`.
- Hours: search `Mon–Sat` in `index.html`.
- The quote form has no backend. Submitting it prepares an email to jerrittswope@yahoo.com
  and shows the request on the page so it can be copied. Nothing is delivered until the visitor
  sends that email. To collect submissions automatically, wire the form to a service such as
  Formspree or Web3Forms and allow that host in the page Content-Security-Policy
  (`form-action` and `connect-src`).
