
/**
 * Email text clients do not support serverside styling,
 * so we have to inline all styles.
 *
 * @see https://github.com/authelia/authelia/blob/master/internal/notification/src/assets/email.template.html
 */
interface EmailTemplateProps {
    url: string;
    host: string;
}

export function html({ url, host }: EmailTemplateProps) {
  const escapedHost = host.replace(/\./g, "&#8203;.")
  return `<body style="background: #f9f9f9;"><table width="100%" border="0" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding: 10px 0 20px 0; background: #1a1a1a;"><h1 style="color: #ffffff; font-family: Arial, sans-serif;">Grand Cinemas</h1></td></tr></table><table width="100%" border="0" cellspacing="20" cellpadding="0" style="background: #ffffff; max-width: 600px; margin: auto; border-radius: 10px;"><tr><td align="center"><p style="font-size: 16px; color: #555555; font-family: Arial, sans-serif;">Click the button below to sign in to your account.</p><a href="${url}" target="_blank" style="font-size: 18px; font-family: Arial, sans-serif; color: #ffffff; text-decoration: none; border-radius: 5px; padding: 12px 25px; background: #ffcc00; display: inline-block;">Sign in</a></td></tr></table></body>`
}

/** Email Text body (fallback for email clients that don't render HTML) */
export function text({ url, host }: EmailTemplateProps) {
  return `Sign in to ${host}\n${url}\n\n`
}
