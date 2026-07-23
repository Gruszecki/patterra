import * as React from 'react'
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  name?: string
  email?: string
  subject?: string
  message?: string
}

const Email = ({ name, email, subject, message }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>New contact form submission: {subject || 'No subject'}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={heading}>New message from Patterra</Heading>
        <Section style={section}>
          <Text style={label}>From</Text>
          <Text style={value}>
            {name || 'Anonymous'} &lt;{email || 'no-reply@patterra.app'}&gt;
          </Text>

          <Text style={label}>Subject</Text>
          <Text style={value}>{subject || 'No subject'}</Text>

          <Hr style={hr} />

          <Text style={label}>Message</Text>
          <Text style={messageStyle}>{message || '—'}</Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Props) => `Contact: ${data.subject || 'No subject'}`,
  displayName: 'Contact form submission',
  previewData: {
    name: 'Jane Doe',
    email: 'jane@example.com',
    subject: 'Question about sizing',
    message: 'Hi, I love the app. Can you help me grade a sweater across sizes?',
  },
} satisfies TemplateEntry

const main = {
  backgroundColor: '#ffffff',
  fontFamily: 'Nunito, Arial, sans-serif',
  color: '#3E3A36',
}

const container = {
  padding: '24px 28px',
  maxWidth: '560px',
}

const heading = {
  fontFamily: 'Fraunces, Georgia, serif',
  fontSize: '24px',
  fontWeight: 600,
  color: '#3E3A36',
  marginBottom: '24px',
}

const section = {
  backgroundColor: '#FAF8F6',
  borderRadius: '12px',
  padding: '20px',
}

const label = {
  fontSize: '12px',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: '#8C847C',
  marginTop: '16px',
  marginBottom: '4px',
}

const value = {
  fontSize: '15px',
  lineHeight: '1.5',
  margin: '0 0 12px 0',
}

const messageStyle = {
  fontSize: '15px',
  lineHeight: '1.6',
  whiteSpace: 'pre-wrap',
  margin: '0',
}

const hr = {
  borderColor: '#E8E2DC',
  margin: '20px 0',
}
