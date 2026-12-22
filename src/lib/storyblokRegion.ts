/**
 * Region handling for the Storyblok space this site reads from.
 *
 * The Vercel Marketplace integration sets `STORYBLOK_REGION` when it provisions
 * a space. It falls back to `eu` so existing Blueprint deployments keep working.
 */
export const storyblokRegions = ['eu', 'us', 'ca', 'ap', 'cn'] as const

export type StoryblokRegion = (typeof storyblokRegions)[number]

export const parseStoryblokRegion = (
  value: string | undefined,
): StoryblokRegion => {
  const region = value?.trim().toLowerCase()
  return storyblokRegions.find((r) => r === region) ?? 'eu'
}

/**
 * The origin of the Storyblok app that embeds this site in the Visual Editor.
 * Spaces in China are edited on a separate app; every other region uses app.storyblok.com.
 */
export const getStoryblokAppOrigin = (region: StoryblokRegion): string =>
  region === 'cn' ? 'https://app.storyblokchina.cn' : 'https://app.storyblok.com'
