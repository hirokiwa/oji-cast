import { Hono } from 'hono'
import { handlePostRequest } from './post/handler'
import type { Env } from './types/domain'

const app = new Hono<{ Bindings: Env }>()

app.get('/', (c) => {
  return c.json({
    status: 'ok',
  })
})

app.post('/post', handlePostRequest)

export default app
