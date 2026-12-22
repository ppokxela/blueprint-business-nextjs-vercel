import { getStoryPath } from '@/delivery-api'
import {
  BridgeSearchParams,
  parseBridgeSearchParams,
} from '@/BridgeSearchParams'
import {
  array,
  formatResult,
  object,
  parseString,
  withDefault,
} from 'pure-parse'
import { notFound } from 'next/navigation'
import { getStoryblokApi } from '@/lib/storyblok'
import { getDraftToken } from '@/lib/previewToken'
import { StoryblokStory } from '@storyblok/react/rsc'
// Parsing: uncomment the lines below to perform runtime validation of the story content
// import { parseContent } from '@/content'

const resolveRelations = ['teamMembers.teamMembers']

type DynamicPageProps = {
  params: Promise<unknown>
  searchParams: Promise<unknown>
}

const parseParams = object<{ slugs: string[] }>({
  slugs: withDefault(array(parseString), []),
})

/**
 * Fetch a story from the Storyblok delivery API.
 * @throws an error if the story could not be fetched or parsed.
 * @param slugs an array of the path segments of the current page
 * @param bridgeSearchParams an object containing the parsed search parameters from the Storyblok bridge
 */
const getStory = async (
  slugs: string[],
  bridgeSearchParams: BridgeSearchParams,
) => {
  const client = getStoryblokApi()

  // In production the default token is public, so drafts are only loaded with the
  // server-only preview token, and only for requests signed by the Visual Editor.
  const draftToken = getDraftToken(bridgeSearchParams)
  const canLoadDraft =
    bridgeSearchParams.version === 'draft' &&
    (draftToken !== undefined || !process.env.STORYBLOK_PREVIEW_TOKEN)

  return await client
    .get(`cdn/stories/${getStoryPath(slugs, bridgeSearchParams)}`, {
      resolve_relations: resolveRelations,
      version: canLoadDraft ? 'draft' : 'published',
      ...(draftToken ? { token: draftToken } : {}),
      // To support internationalization in production, you'll want to adjust this;
      //  for example, by parsing the language code from the path.
      language:
        bridgeSearchParams.version === 'draft'
          ? bridgeSearchParams._storyblok_lang
          : 'default',
    })
    .then((result) => result.data)
    .catch((error: { status: number; message: string }) => {
      if (error.status === 404) {
        notFound()
      }
      throw new Error(`Failed to fetch story: ${error.status} ${error.message}`)
    })
}

export default async function DynamicPage(props: DynamicPageProps) {
  const paramsResult = parseParams(await props.params)

  if (paramsResult.error) {
    throw new Error(
      `Failed to parse params: the folders in the app directory are likely misconfigured ${formatResult(paramsResult)}`,
    )
  }

  const bridgeSearchParams = parseBridgeSearchParams(await props.searchParams)

  const { story } = await getStory(paramsResult.value.slugs, bridgeSearchParams)

  // Parsing: uncomment the lines below to perform runtime validation of the story content
  // const contentResult = parseContent(story.content)
  // if (contentResult.error) {
  //   throw new Error(
  //     `Failed to parse story content: ${formatResult(contentResult)}`,
  //   )
  // }
  // story.content = contentResult.value

  return (
    <StoryblokStory
      story={story}
      bridgeOptions={{
        resolveRelations,
      }}
    />
  )
}
