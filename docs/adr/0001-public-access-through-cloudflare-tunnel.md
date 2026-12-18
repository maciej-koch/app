# Public access through a Cloudflare Tunnel

The VPS shares its IPv4 address with other customers and only receives a few high-numbered ports, so it cannot serve public HTTPS on 80/443 over IPv4. We run `cloudflared` next to the app, which connects out to Cloudflare and forwards traffic to an internal Caddy; Caddy routes to the web app and API but does not handle public HTTPS.

## Considered Options

- **Caddy facing the internet with its own certificates**: the usual VPS setup, but only reachable over IPv6 here.
- **The hosting provider's free subdomain**: simplest, but gives up our own domain and teaches less about DNS.

## Consequences

- The domain's DNS must be managed by Cloudflare, which also decrypts and can see the traffic.
- No web ports are opened on the server. Containers must not publish ports publicly, because the server's IPv6 address has no port restrictions.
