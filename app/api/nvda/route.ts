import {getNvdaQuote} from '@/app/components/nvdaQuote'

/** Nvidia's latest share price for the stock ticker at the bottom of every page. */
export async function GET() {
  const quote = await getNvdaQuote(15)
  return quote
    ? Response.json(quote)
    : Response.json({error: 'Price unavailable'}, {status: 502})
}
