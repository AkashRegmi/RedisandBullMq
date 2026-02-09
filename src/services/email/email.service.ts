import path from 'path'
import pug from 'pug'
import { defaultFrom, emailTransporter } from '../../configs/email.config'

interface SendTemplateEmailOptions {
  to: string | string[]
  subject: string
  template: 'welcome' | 'otp' | 'reset-password'
  context?: Record<string, any>
}

class EmailService {
  private renderTemplate(template: string, context: object) {
    const templatePath = path.join(
      process.cwd(),
      'src',
      'templates',
      'email',
      `${template}.pug`,
    )

    return pug.renderFile(templatePath, context)
  }

  async sendTemplateEmail(options: SendTemplateEmailOptions) {
    const { to, subject, template, context = {} } = options

    const html = this.renderTemplate(template, {
      subject,
      ...context,
    })

    await emailTransporter.sendMail({
      from: defaultFrom,
      to,
      subject,
      html,
    })
  }
  sendEmail(to: string, subject: string, html: string) {
    return emailTransporter.sendMail({
      from: defaultFrom,
      to,
      subject,
      html,
    })
  }
}

export const emailService = new EmailService()
