import * as React from 'react'
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  name?: string
}

const Email = ({ name }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>We received your message and will reply soon.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={heading}>Thanks for reaching out</Heading>
        <Section style={section}>
          <Text style={text}>Hi {name || 'there'},</Text>
          <Text style={text}>
            We received your message and will get back to you as soon as we can.
            There is no need to reply to this email.
          </Text>
          <Text style={text}>— The Patterra team</Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'We received your message',
  displayName: 'Contact form confirmation',
  previewData: { name: 'Jane' },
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

const text = {
  fontSize: '15px',
  lineHeight: '1.6',
  margin: '0 0 16px 0',
}
