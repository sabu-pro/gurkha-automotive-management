export function providerFailure(error: {
  name?: string;
  message?: string;
  statusCode?: number | null;
}) {
  const detail = (error.message || '').toLowerCase();
  let explanation = 'Email provider rejected the request. Review the provider dashboard.';
  if (
    detail.includes('not authorized to send') ||
    (detail.includes('domain') &&
      (detail.includes('verif') || detail.includes('permission') || detail.includes('restrict')))
  )
    explanation =
      'Sender domain is unverified or is not permitted by this API key. Check the Resend domain and key restrictions.';
  else if (detail.includes('testing emails') || detail.includes('test email'))
    explanation =
      'Resend test-domain restrictions blocked delivery. Use a verified sending domain or an allowed account test recipient.';
  else if (detail.includes('from') && (detail.includes('invalid') || detail.includes('format')))
    explanation =
      'Sender format is invalid. Use a verified email address, optionally with a display name.';
  else if (['invalid_api_key', 'restricted_api_key', 'missing_api_key'].includes(error.name||''))
    explanation = 'Resend API key is invalid or lacks sending permission for this domain.';
  else if (error.statusCode === 429)
    explanation = 'Resend rate limit reached. The queue will retry within its safe window.';
  return {
    error: `${explanation} [${error.name || 'provider_error'}${error.statusCode ? '/' + error.statusCode : ''}]`,
    retrySafe: error.statusCode === 429 || (!!error.statusCode && error.statusCode >= 500),
  };
}
