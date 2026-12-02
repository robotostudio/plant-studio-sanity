import type {NextRequest} from 'next/server'

import {getStockQuotes} from '@/app/components/stockQuote'

/**
 * Latest share prices for the stock ticker at the bottom of every page.
 * Takes up to 10 symbols, such as /api/quotes?symbols=NVDA,AAPL
 */
export async function GET(request: NextRequest) {
  const symbols = (request.nextUrl.searchParams.get('symbols') ?? '')
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
  if (symbols.length === 0) {
    return Response.json({error: 'No symbols given'}, {status: 400})
  }
  const quotes = await getStockQuotes(symbols, 15)
  return Object.keys(quotes).length > 0
    ? Response.json(quotes)
    : Response.json({error: 'Prices unavailable'}, {status: 502})
}
