```txt
npm install
npm run dev
```

`POST /post` requires these secrets:

```txt
API_BEARER_TOKEN
SESSION_ENCRYPTION_KEY
X_LOGIN_IDENTIFIER
X_LOGIN_PASSWORD
X_LOGIN_SECONDARY_IDENTIFIER
```

Replace the `X_KV` namespace IDs in `wrangler.jsonc` before deploying.

```txt
npm run deploy
```

[For generating/synchronizing types based on your Worker configuration run](https://developers.cloudflare.com/workers/wrangler/commands/#types):

```txt
npm run cf-typegen
```

Pass the `CloudflareBindings` as generics when instantiating `Hono`:

```ts
// src/index.ts
const app = new Hono<{ Bindings: CloudflareBindings }>()
```
