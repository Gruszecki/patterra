import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

const contactSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name must be 100 characters or less'),
  email: z.string().trim().email('Invalid email address').max(255, 'Email must be 255 characters or less'),
  subject: z.string().trim().min(1, 'Subject is required').max(200, 'Subject must be 200 characters or less'),
  message: z.string().trim().min(1, 'Message is required').max(5000, 'Message must be 5000 characters or less'),
})

// Simple per-email rate limit: one submission per 60 seconds per email address.
const recentSubmissions = new Map<string, number>()

function isRateLimited(email: string): boolean {
  const normalized = email.toLowerCase().trim()
  const last = recentSubmissions.get(normalized)
  const now = Date.now()
  if (last && now - last < 60_000) {
    return true
  }
  recentSubmissions.set(normalized, now)
  // Prune old entries occasionally to prevent unbounded growth.
  if (recentSubmissions.size > 500) {
    const cutoff = now - 60_000
    for (const [key, ts] of recentSubmissions) {
      if (ts < cutoff) recentSubmissions.delete(key)
    }
  }
  return false
}

export const Route = createFileRoute('/api/contact')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const adminEmail = process.env.CONTACT_ADMIN_EMAIL
        if (!adminEmail) {
          console.error('CONTACT_ADMIN_EMAIL is not configured')
          return Response.json(
            { error: 'Server configuration error' },
            { status: 500 }
          )
        }

        let body: unknown
        try {
          body = await request.json()
        } catch {
          return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
        }

        const parsed = contactSchema.safeParse(body)
        if (!parsed.success) {
          const issues = parsed.error.issues.map((i) => i.message)
          return Response.json({ error: issues.join('. ') }, { status: 400 })
        }

        const { name, email, subject, message } = parsed.data

        if (isRateLimited(email)) {
          return Response.json(
            { error: 'Please wait a minute before sending another message.' },
            { status: 429 }
          )
        }

        const { sendContactEmails } = await import('@/lib/email.server')
        const result = await sendContactEmails({ name, email, subject, message, adminEmail })

        if (!result.ok) {
          return Response.json({ error: result.error ?? 'Failed to send message' }, { status: 500 })
        }

        return Response.json({ success: true })
      },
    },
  },
})
