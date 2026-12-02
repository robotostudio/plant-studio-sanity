import StockTicker from '@/app/components/StockTicker'
import {getNvdaQuote} from '@/app/components/nvdaQuote'

/** Gives the ticker a first price so it shows numbers before its own refresh runs. */
export default async function StockTickerServer() {
  const quote = await getNvdaQuote(60)
  return <StockTicker initialQuote={quote} />
}
