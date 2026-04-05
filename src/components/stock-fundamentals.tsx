"use client"

import { useQuery } from "@tanstack/react-query"
import { getStockProfiles, getInrUsdRate } from "@/app/actions/finance"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "./ui/card"
import { Loader2 } from "lucide-react"

export function StockFundamentals({ symbol }: { symbol: string }) {
  const { data: profileData, isLoading, error } = useQuery({
    queryKey: ["stockProfile", symbol],
    queryFn: () => getStockProfiles(symbol),
    staleTime: 60 * 60 * 1000, 
  })

  const { data: exchangeRate } = useQuery({
    queryKey: ["exchangeRate"],
    queryFn: () => getInrUsdRate(),
    staleTime: 60 * 60 * 1000,
  })

  // Format currency with USD conversion
  const formatCurrency = (num?: number) => {
    if (!num) return { inr: "N/A", usd: null }
    
    // INR Formatting
    const options = { minimumFractionDigits: 2, maximumFractionDigits: 2 }
    let inr = ""
    if (num >= 1e7) inr = `₹${(num / 1e7).toLocaleString('en-IN', options)}Cr`
    else if (num >= 1e5) inr = `₹${(num / 1e5).toLocaleString('en-IN', options)}L`
    else inr = `₹${num.toLocaleString('en-IN')}`

    // USD Formatting
    let usd = null
    if (exchangeRate) {
      const usdValue = num / exchangeRate
      if (usdValue >= 1e9) usd = `$${(usdValue / 1e9).toFixed(2)}B`
      else if (usdValue >= 1e6) usd = `$${(usdValue / 1e6).toFixed(2)}M`
      else if (usdValue >= 1e3) usd = `$${(usdValue / 1e3).toFixed(2)}k`
      else usd = `$${usdValue.toFixed(2)}`
    }

    return { inr, usd }
  }

  if (isLoading) {
    return (
      <Card className="h-full bg-zinc-950/80">
        <CardHeader>
          <CardTitle>Fundamentals</CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center flex-col items-center py-10 h-64">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-500 mb-4" />
          <span className="text-sm text-zinc-500">Loading fundamental data...</span>
        </CardContent>
      </Card>
    )
  }

  if (error || !profileData) {
    return (
      <Card className="h-full bg-zinc-950/80">
        <CardHeader>
          <CardTitle>Fundamentals</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-zinc-500 text-sm">Fundamental data unavailable for {symbol}.</p>
        </CardContent>
      </Card>
    )
  }

  const profile: any = profileData;
  const { price, summaryDetail, defaultKeyStatistics } = profile

  const dataPoints = [
    { label: "Market Cap", value: formatCurrency(summaryDetail?.marketCap || price?.marketCap), isCurrency: true },
    { label: "P/E Ratio", value: summaryDetail?.trailingPE?.toFixed(2) || "N/A" },
    { label: "Forward P/E", value: summaryDetail?.forwardPE?.toFixed(2) || "N/A" },
    { label: "Beta", value: summaryDetail?.beta?.toFixed(2) || "N/A" },
    { label: "Dividend Yield", value: summaryDetail?.dividendYield ? `${(summaryDetail.dividendYield * 100).toFixed(2)}%` : "N/A" },
    { label: "52 Week High", value: formatCurrency(summaryDetail?.fiftyTwoWeekHigh), isCurrency: true },
    { label: "52 Week Low", value: formatCurrency(summaryDetail?.fiftyTwoWeekLow), isCurrency: true },
    { label: "Volume", value: summaryDetail?.volume?.toLocaleString('en-IN') || "N/A" },
    { label: "Price / Book", value: defaultKeyStatistics?.priceToBook?.toFixed(2) || "N/A" },
    { label: "Profit Margin", value: defaultKeyStatistics?.profitMargins ? `${(defaultKeyStatistics.profitMargins * 100).toFixed(2)}%` : "N/A" },
  ]

  return (
    <Card className="h-full bg-zinc-950/80 border-zinc-800">
      <CardHeader className="border-b border-zinc-800/50 pb-4">
        <CardTitle className="text-xl">Fundamentals</CardTitle>
        <CardDescription>Key statistics and valuation</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <div className="grid grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 divide-x divide-zinc-800/50">
          <div className="flex flex-col divide-y divide-zinc-800/50">
            {dataPoints.slice(0, 5).map((dp: any, i) => (
              <div key={i} className="flex justify-between items-start p-4">
                <span className="text-zinc-400 text-sm font-medium pt-0.5">{dp.label}</span>
                <div className="flex flex-col items-end">
                  <span className="text-zinc-100 font-semibold">
                    {dp.isCurrency ? dp.value.inr : dp.value}
                  </span>
                  {dp.isCurrency && dp.value.usd && (
                    <span className="text-zinc-500 text-xs font-bold leading-tight mt-0.5">
                      {dp.value.usd}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-col divide-y divide-zinc-800/50">
            {dataPoints.slice(5, 10).map((dp: any, i) => (
              <div key={i + 5} className="flex justify-between items-start p-4">
                <span className="text-zinc-400 text-sm font-medium pt-0.5">{dp.label}</span>
                <div className="flex flex-col items-end">
                  <span className="text-zinc-100 font-semibold">
                    {dp.isCurrency ? dp.value.inr : dp.value}
                  </span>
                  {dp.isCurrency && dp.value.usd && (
                    <span className="text-zinc-500 text-xs font-bold leading-tight mt-0.5">
                      {dp.value.usd}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
