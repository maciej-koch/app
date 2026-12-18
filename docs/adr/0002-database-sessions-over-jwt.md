# Database sessions over JWTs

Sessions are stored in PostgreSQL, and the browser holds only a random session ID in an httpOnly cookie. JWTs are the common default in NestJS examples, but we have one API and one web client on the same address, so they would add refresh tokens and make immediate logout harder while solving no problem we have.

## Consequences

- Each authenticated request needs a database lookup, which is negligible at this scale.
- Adding a mobile client or separate services later would be a reason to revisit this.
