# AntsData n8n Workflow Templates

Ready-to-import [n8n](https://n8n.io) workflows powered by the [AntsData](https://antsdata.com/en/) scraping API.
Every template uses the [`n8n-nodes-antsdata`](https://github.com/lancemuthu/n8n-nodes-antsdata) node and was run end to end against the live API before publishing.

## Templates

| Template | File | Trigger | What it does | Endpoint (price per 1,000 records) |
|---|---|---|---|---|
| Amazon price monitor | [`amazon-price-monitor.json`](workflows/amazon-price-monitor.json) | Every 6 hours | Tracks product prices and flags drops / increases since the last run | `amazon-scraper/product` ($0.55) |
| Google Maps lead generation | [`google-maps-lead-generation.json`](workflows/google-maps-lead-generation.json) | Manual | Turns a Maps search into deduplicated leads with phone / website | `google-scraper/maps` ($1) |
| LinkedIn jobs tracker | [`linkedin-jobs-tracker.json`](workflows/linkedin-jobs-tracker.json) | Daily 09:00 | Returns only job posts that were not seen in previous runs | `linkedin-scraper/jobs` ($1.20) |
| Google SERP rank tracker | [`serp-rank-tracker.json`](workflows/serp-rank-tracker.json) | Daily 08:00 | Finds the organic position of your domain for each keyword | `serp/google/search` ($1 per 1,000 queries) |
| GitHub trend discovery | [`github-trend-discovery.json`](workflows/github-trend-discovery.json) | Manual | Finds new repositories on a topic, enriches the top 5 and builds a Markdown digest | `github-scraper/repo-discover` + `repo-metadata` ($2 each) |
| YouTube comments insights | [`youtube-comments-insights.json`](workflows/youtube-comments-insights.json) | Manual | Collects comments and summarizes keyword sentiment and the most liked comments | `youtube-scraper/comments` ($2) |
| Web Unlocker to RAG chunks | [`web-unlocker-to-rag-chunks.json`](workflows/web-unlocker-to-rag-chunks.json) | Manual | Fetches pages as Markdown and splits them into chunks for a vector store | Web Unlocker, from 1 credit / $0.0003 per page (see notes) |

Running all seven templates once with their default limits cost about $0.13 in our tests.

Each workflow includes a **Setup notes** sticky note with the steps that apply to it.

## Prerequisites

1. A self-hosted n8n instance.
2. The AntsData node installed. It is currently distributed through GitHub, so load it as a custom extension:

   ```bash
   git clone https://github.com/lancemuthu/n8n-nodes-antsdata.git
   cd n8n-nodes-antsdata && npm install && npm run build
   ```

   Then mount it into n8n, for example with Docker Compose:

   ```yaml
   services:
     n8n:
       environment:
         - N8N_CUSTOM_EXTENSIONS=/home/node/.n8n/custom
       volumes:
         - ./n8n-nodes-antsdata:/home/node/.n8n/custom/n8n-nodes-antsdata:ro
   ```

3. An AntsData API key from the AntsData console.

## Import a template

1. In n8n, open **Workflows → Import from File** (or paste the JSON into an empty canvas).
2. Open each **AntsData** node and create / select an **AntsData API** credential.
3. Follow the **Setup notes** in the workflow, then run it or activate it.

Templates never contain credentials or API keys.

## Node type

n8n identifies the node differently depending on how it is installed:

| Installation | Node type |
|---|---|
| Custom extension (current) | `CUSTOM.antsData` |
| npm community package | `@antsdata/n8n-nodes-antsdata.antsData` |

The templates use `CUSTOM.antsData`. If you install the node as an npm package, switch all templates with:

```bash
npm run use:npm      # or: npm run use:custom
```

## Notes

- **Static data**: The price monitor and jobs tracker remember previous results with workflow static data. n8n only persists it for active workflows (production executions), not for manual test runs.
- **Amazon delivery location**: Keep `marketplaceCountryCode` and `postalCode` set to a location inside the marketplace. Without them Amazon may show "cannot be shipped" and return no price.
- **Costs**: AntsData charges per record returned. Keep `Record Limit` small while testing. See [Costs and Budget](https://github.com/lancemuthu/n8n-nodes-antsdata#costs-and-budget) in the node README.
- **Web Unlocker**: billed per page, with a minimum of 1 credit ($0.0003). The exact amount depends on page size and anti-bot difficulty. In testing across 500 pages the lightest page cost 1 credit ($0.0003) and the heaviest cost 90 credits ($0.027). Pages that cannot be reached (422 `target_unreachable`) are not charged, but a target page that returns 404 is still charged.

## Customize and troubleshoot

- Fields, rules and prices for every endpoint: [endpoints.md](https://github.com/lancemuthu/n8n-nodes-antsdata/blob/main/docs/endpoints.md)
- Error codes and common problems: [troubleshooting.md](https://github.com/lancemuthu/n8n-nodes-antsdata/blob/main/docs/troubleshooting.md)

## Validate

```bash
npm run validate
```

Checks JSON structure, connections, that no credentials or keys are embedded, and that every AntsData node uses a known REST v2 endpoint with its required fields filled. CI runs the same check on every push.

## License

MIT
