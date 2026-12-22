# Storyblok Business Blueprint for Next.js on Vercel

A business website built with [Next.js](https://nextjs.org) and [Storyblok](https://www.storyblok.com). Deploy it with the Storyblok integration on the [Vercel Marketplace](https://vercel.com/marketplace): Vercel creates a Storyblok space with the blueprint's content types and sample pages, and connects it to your project.

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fppokxela%2Fblueprint-business-nextjs-vercel&project-name=storyblok-business&repository-name=storyblok-business&stores=%5B%7B%22type%22%3A%22integration%22%2C%22integrationSlug%22%3A%22storyblok%22%2C%22productSlug%22%3A%22space%22%7D%5D)

The button clones this repository and asks you to install the Storyblok integration. Installing it:

1. Creates a Storyblok space (one Vercel resource is one Storyblok space) in the region you pick.
2. Seeds the space with the blueprint's components and sample stories.
3. Adds the environment variables below to your project.
4. Sets the space's Visual Editor preview URL to your production domain once the project is connected.

To open the space, go to **Storage** in your Vercel project, select the Storyblok resource and click **Open in Storyblok**.

> The `integrationSlug` (`storyblok`) and `productSlug` (`space`) in the button URL must match the integration's slugs in the Vercel Integrations Console. Update them if the published slugs differ.

## Environment variables

| Name | Set by | Exposed to browser | Description |
| --- | --- | --- | --- |
| `STORYBLOK_DELIVERY_API_TOKEN` | Integration | Yes | Delivery API token. Production gets a **public** token (published content only). Preview and development get a **preview** token. |
| `STORYBLOK_PREVIEW_TOKEN` | Integration | No | Preview token, server-only. Production uses it to load drafts, but only for requests signed by the Visual Editor. See `src/lib/previewToken.ts`. |
| `STORYBLOK_REGION` | Integration | Yes | Region of the space: `eu`, `us`, `ca`, `ap` or `cn`. Defaults to `eu`. |
| `STORYBLOK_API_BASE_URL` | Integration | Yes | Delivery API origin for the region, for example `https://api-us.storyblok.com`. |
| `STORYBLOK_APP_URL` | You (optional) | No | Overrides the Storyblok app origin allowed in the `frame-ancestors` CSP. Defaults to `https://app.storyblok.com`, or `https://app.storyblokchina.cn` for `cn`. |

Every variable in `next.config.ts` → `env` is bundled into client JavaScript. Never add `STORYBLOK_PREVIEW_TOKEN` there.

## Visual Editor

- The integration sets the space's default preview URL to your production domain. Drafts load there through the signed-request check.
- To preview a branch deployment, add its URL under **Settings → Visual Editor** in Storyblok. If [Deployment Protection](https://vercel.com/docs/deployment-protection) is on for previews, the editor iframe needs a [protection bypass](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection) or the preview must be public.
- The site sends `Content-Security-Policy: frame-ancestors 'self' <storyblok app>` so only Storyblok can embed it.

## Local development

```bash
npm install
```

Link the Vercel project and pull the development variables (a preview token):

```bash
vercel link
```

```bash
vercel env pull .env.local
```

Without Vercel, copy `.env.example` to `.env.local` and fill it in.

The Visual Editor needs HTTPS, so `npm run dev` starts Next.js with a self-signed certificate:

```bash
npm run dev
```

Open [https://localhost:3000](https://localhost:3000). Use `npm run dev:http` if you don't need the Visual Editor.

## Content model

The page route loads stories from the `pages` folder of your space. If a story is missing, the route returns 404, so a space must contain the blueprint's components and stories. The integration seeds them from a template space; to set up a space by hand, use the Storyblok Business Blueprint when creating it.

### Add a component

1. Update the content model in `src/content/content-model.ts`.
2. Create a component that renders the content in `src/storyblok/`.
3. Register the component in `src/lib/storyblok.ts`.

### Validation and parsing

The content model is typed but not validated by default. To parse it at runtime, find the comments that start with `// Parsing:` and uncomment the lines below them. This project uses [PureParse](https://pureparse.dev/), which lets you [type check the parser](https://pureparse.dev/guide/why-pure-parse.html#why-pureparse). When you add a component, update the parsing logic too.

## Issues

Report issues with the blueprint at https://github.com/ppokxela/blueprint-business-nextjs-vercel/issues.
