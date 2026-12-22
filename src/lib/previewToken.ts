import 'server-only'
import { createHash, timingSafeEqual } from 'node:crypto'
import type { BridgeSearchParams } from '@/BridgeSearchParams'

/** Storyblok's editor signatures are only accepted for one hour. */
const MAX_SIGNATURE_AGE_SECONDS = 60 * 60

/**
 * Returns the token to use for a draft request, or `undefined` to use the default client token.
 *
 * In production, `STORYBLOK_DELIVERY_API_TOKEN` is a public token (published content only),
 * because it is exposed to the browser. `STORYBLOK_PREVIEW_TOKEN` is never exposed to the client.
 * It is only used when the request carries a valid Visual Editor signature:
 * `sha1(space_id:preview_token:timestamp)`.
 *
 * See https://www.storyblok.com/docs/concepts/visual-editor#validate-the-request
 */
export const getDraftToken = (
  params: BridgeSearchParams,
): string | undefined => {
  if (params.version !== 'draft') {
    return undefined
  }

  const previewToken = process.env.STORYBLOK_PREVIEW_TOKEN
  if (!previewToken) {
    // Development and preview deployments receive a preview token as their delivery token.
    return undefined
  }

  const spaceId = params['_storyblok_tk[space_id]']
  const timestamp = params['_storyblok_tk[timestamp]']
  const signature = params['_storyblok_tk[token]']

  const age = Math.floor(Date.now() / 1000) - Number(timestamp)
  if (!Number.isFinite(age) || age < 0 || age > MAX_SIGNATURE_AGE_SECONDS) {
    return undefined
  }

  const expected = createHash('sha1')
    .update(`${spaceId}:${previewToken}:${timestamp}`)
    .digest('hex')

  const valid =
    expected.length === signature.length &&
    timingSafeEqual(Buffer.from(expected), Buffer.from(signature))

  return valid ? previewToken : undefined
}
