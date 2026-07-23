import * as React from 'react'
import { render } from '@react-email/render'
import { supabaseAdmin } from '@/integrations/supabase/client.server'
import { template as submissionTemplate } from '@/lib/email-templates/contact-form-submission'
import { template as confirmationTemplate } from '@/lib/email-templates/contact-confirmation'
import type { TemplateEntry } from '@/lib/email-templates/registry'

const SENDER_DOMAIN = 'notify.patterra.app'

function resolveSubject(
  subject: TemplateEntry['subject'],
  data: Record<string, any>
): string {
  return typeof subject === 'function' ? subject(data) : subject
}
const FROM_DOMAIN = 'patterra.app'
const FROM_NAME = 'Patterra Support'

function generateToken(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

async function getOrCreateUnsubscribeToken(supabase: typeof supabaseAdmin, email: string): Promise<string | null> {
  const normalized = email.toLowerCase().trim()
  const { data: existing } = await supabase
    .from('email_unsubscribe_tokens')
    .select('token, used_at')
    .eq('email', normalized)
    .maybeSingle()

  if (existing && !existing.used_at) return existing.token
  if (existing?.used_at) return null

  const token = generateToken()
  const { error } = await supabase
    .from('email_unsubscribe_tokens')
    .upsert({ token, email: normalized }, { onConflict: 'email', ignoreDuplicates: true })

  if (error) {
    console.error('Failed to create unsubscribe token', error)
    return null
  }

  const { data: stored } = await supabase
    .from('email_unsubscribe_tokens')
    .select('token')
    .eq('email', normalized)
    .maybeSingle()

  return stored?.token ?? null
}

async function isSuppressed(supabase: typeof supabaseAdmin, email: string): Promise<boolean> {
  const { data } = await supabase
    .from('suppressed_emails')
    .select('id')
    .eq('email', email.toLowerCase().trim())
    .maybeSingle()
  return !!data
}

async function enqueueEmail(
  supabase: typeof supabaseAdmin,
  {
    to,
    subject,
    html,
    text,
    templateName,
    idempotencyKey,
  }: {
    to: string
    subject: string
    html: string
    text: string
    templateName: string
    idempotencyKey: string
  }
): Promise<{ ok: boolean; error?: string }> {
  const token = await getOrCreateUnsubscribeToken(supabase, to)
  if (token === null) {
    return { ok: false, error: 'Recipient is unsubscribed' }
  }

  const messageId = crypto.randomUUID()
  await supabase.from('email_send_log').insert({
    message_id: messageId,
    template_name: templateName,
    recipient_email: to,
    status: 'pending',
  })

  const { error } = await supabase.rpc('enqueue_email', {
    queue_name: 'transactional_emails',
    payload: {
      message_id: messageId,
      to,
      from: `${FROM_NAME} <support@${FROM_DOMAIN}>`,
      sender_domain: SENDER_DOMAIN,
      subject,
      html,
      text,
      purpose: 'transactional',
      label: templateName,
      idempotency_key: idempotencyKey,
      unsubscribe_token: token,
      queued_at: new Date().toISOString(),
    },
  })

  if (error) {
    console.error('Failed to enqueue email', error)
    await supabase.from('email_send_log').insert({
      message_id: messageId,
      template_name: templateName,
      recipient_email: to,
      status: 'failed',
      error_message: 'Failed to enqueue email',
    })
    return { ok: false, error: 'Failed to enqueue email' }
  }

  return { ok: true }
}

export async function sendContactEmails({
  name,
  email,
  subject,
  message,
  adminEmail,
}: {
  name: string
  email: string
  subject: string
  message: string
  adminEmail: string
}): Promise<{ ok: boolean; error?: string }> {
  const idempotencyKey = `contact-${email.toLowerCase().trim()}-${Date.now()}`

  // 1. Notify admin
  const submissionElement = React.createElement(submissionTemplate.component, {
    name,
    email,
    subject,
    message,
  })
  const submissionHtml = await render(submissionElement)
  const submissionText = await render(submissionElement, { plainText: true })
  const submissionSubject = resolveSubject(submissionTemplate.subject, {
    name,
    email,
    subject,
    message,
  })

  const adminSuppressed = await isSuppressed(supabaseAdmin, adminEmail)
  if (!adminSuppressed) {
    const adminResult = await enqueueEmail(supabaseAdmin, {
      to: adminEmail,
      subject: submissionSubject,
      html: submissionHtml,
      text: submissionText,
      templateName: 'contact-form-submission',
      idempotencyKey: `${idempotencyKey}-admin`,
    })
    if (!adminResult.ok) return adminResult
  }

  // 2. Confirm receipt to the user
  const userSuppressed = await isSuppressed(supabaseAdmin, email)
  if (!userSuppressed) {
    const confirmationElement = React.createElement(confirmationTemplate.component, { name })
    const confirmationHtml = await render(confirmationElement)
    const confirmationText = await render(confirmationElement, { plainText: true })
    const confirmationSubject = resolveSubject(confirmationTemplate.subject, { name })

    const userResult = await enqueueEmail(supabaseAdmin, {
      to: email,
      subject: confirmationSubject,
      html: confirmationHtml,
      text: confirmationText,
      templateName: 'contact-confirmation',
      idempotencyKey: `${idempotencyKey}-user`,
    })
    if (!userResult.ok) return userResult
  }

  return { ok: true }
}
