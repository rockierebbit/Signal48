# Cloudflare migration

The Workers adapter reuses the existing tested recruitment handler. Static assets are public; server code and Apps Script remain outside the assets directory.
The new deployment deliberately accepts no applications until the existing Google Apps Script URL, secret, compatible approved privacy version and JOIN_ENABLED are configured as runtime bindings. Never commit them. Keep Netlify live until the notice/provider change is approved, the endpoint is configured, and the flow has been verified. No personal data was moved.
