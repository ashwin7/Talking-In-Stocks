"use client"

import { AdvancedRealTimeChart } from "react-ts-tradingview-widgets"
import { Card, CardContent } from "./ui/card"

export function StockChart({ symbol }: { symbol: string }) {
  // Extract TradingView compatible symbol (e.g., AAPL is fine, RELIANCE.NS -> NSE:RELIANCE or BSE:RELIANCE)
  // TradingView advanced chart doesn't use `.NS`, so we clean it up
  let tvSymbol = symbol
  if (symbol.endsWith(".NS")) {
    tvSymbol = `BSE:${symbol.replace(".NS", "")}` // Try BSE for wider availability
  }

  return (
    <Card className="h-[600px] w-full overflow-hidden border-zinc-800 bg-zinc-950/80 shadow-2xl backdrop-blur-xl">
      <CardContent className="h-full p-0 flex flex-col">
        <div className="w-full flex-grow p-1">
          <AdvancedRealTimeChart
            theme="dark"
            symbol={tvSymbol}
            interval="D"
            autosize={true}
            allow_symbol_change={false}
            hide_side_toolbar={false}
            enable_publishing={false}
            hide_top_toolbar={false}
            studies={["Volume@tv-basicstudies"]}
          />
        </div>
      </CardContent>
    </Card>
  )
}
