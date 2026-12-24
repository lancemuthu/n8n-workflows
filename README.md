# AntsData n8n Workflow Templates

Ready-to-import [n8n](https://n8n.io) workflows powered by the [AntsData](https://antsdata.com/en/) scraping API.
Every template uses the [`n8n-nodes-antsdata`](https://github.com/lancemuthu/n8n-nodes-antsdata) node and was run end to end against the live API before publishing.

## Getting started

Two small workflows to learn how the AntsData node works. They need nothing but an AntsData credential.

| Template | What you learn | Cost per run |
|---|---|---|
| [Your first scrape](workflows/getting-started-first-scrape.json) | Check your balance (free), scrape one Amazon product, keep only the fields you need | $0.0006 |
| [Any URL to Markdown](workflows/getting-started-url-to-markdown.json) | Fetch any page with Web Unlocker and split the Markdown into chunks for an AI / RAG pipeline | from $0.0003 per page |

## Use cases

Ready-to-run workflows for real jobs. Edit the **Config** node, connect Google Sheets (and Slack where used), then activate.

| Template | Who it is for | What you get | Schedule | Typical cost |
|---|---|---|---|---|
| [Find importers & distributors abroad](workflows/export-buyer-finder.json) | Exporters, B2B sales | A lead sheet of foreign buyers from Google search + Google Maps, with emails, phones and contact page scraped from each website | Manual | ≈ $0.10 per run |
| [Competitor price & stock alerts](workflows/competitor-price-stock-alerts.json) | E-commerce sellers | Slack alert when an Amazon price moves, stock or Buy Box changes, a coupon appears, or another store undercuts your price on Google Shopping | Every 6 hours | $0.0016 per product per check |
| [Brand complaint monitor](workflows/brand-complaint-monitor.json) | Brand, support, product teams | New complaints from Reddit and YouTube comments, grouped by theme, with a weekly Slack digest | Weekly | ≈ $0.35 per run |
| [Amazon negative review tracker](workflows/amazon-negative-review-tracker.json) | Amazon sellers, product teams | New 1–3 star reviews of your or competitors' products, tagged by theme, with a daily summary | Daily | $0.00055 per review |
| [TikTok trend vs Amazon competition](workflows/tiktok-product-validation.json) | Product research, dropshipping | Per keyword: TikTok views and engagement vs Amazon price, reviews and ad density, with a verdict | Manual | ≈ $0.035 per keyword |
| [Competitor hiring signals](workflows/competitor-hiring-signals.json) | Sales, investors, strategy | New LinkedIn job posts per competitor, classified by department, with a weekly digest | Weekly | $0.0012 per job post |
| [Google rank tracker with drop alerts](workflows/serp-rank-tracker.json) | SEO, marketing | Daily rank of your domain per keyword, logged to Sheets, with a Slack alert on drops, gains and page-1 entries / exits | Daily | $0.001 per keyword |

Each template includes a **Setup notes** sticky note with its steps, the Google Sheets header row it expects, and a cost estimate.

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
3. Use-case templates only: edit the **Config** node (products, keywords, companies, Google Sheet ID, Slack channel), create the Google Sheets tab with the header row from the Setup notes, and select your Google Sheets / Slack credentials. Don't need Slack? Delete the Slack node; the sheet still gets every row.
4. Click **Run now** once to check the output, then activate the workflow.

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

- **Only new results**: Use-case templates remember what they already reported (and the last price / rank) in workflow static data, so each run only saves and alerts on new or changed items. n8n only persists static data for active workflows (scheduled runs), so manual **Run now** tests don't update it.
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
