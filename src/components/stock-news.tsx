"use client"

import { useQuery } from "@tanstack/react-query"
import { getStockNews } from "@/app/actions/finance"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "./ui/card"
import { Loader2, ExternalLink } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export function StockNews({ symbol }: { symbol: string }) {
  const { data: news, isLoading, error } = useQuery({
    queryKey: ["stockNews", symbol],
    queryFn: () => getStockNews(symbol),
    staleTime: 5 * 60 * 1000, 
  })

  // Format date safely
  const formatDate = (dateString?: globalThis.Date | string | number) => {
    if (!dateString) return "Recent";
    try {
      const date = new Date(dateString);
      return formatDistanceToNow(date, { addSuffix: true });
    } catch {
      return "Recent";
    }
  }

  if (isLoading) {
    return (
      <Card className="h-full flex flex-col bg-zinc-950/80">
        <CardHeader className="shrink-0">
          <CardTitle>Related News</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-1 items-center justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
        </CardContent>
      </Card>
    )
  }

  if (error || !news || news.length === 0) {
    return (
      <Card className="h-full flex flex-col bg-zinc-950/80">
        <CardHeader className="shrink-0">
          <CardTitle>Related News</CardTitle>
        </CardHeader>
        <CardContent className="flex-1">
          <p className="text-zinc-500 text-sm">No recent news found for this stock.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-full flex flex-col bg-zinc-950/80 border-zinc-800">
      <CardHeader className="border-b border-zinc-800/50 pb-4 shrink-0">
        <CardTitle className="text-xl">Latest News</CardTitle>
        <CardDescription>From leading financial sources</CardDescription>
      </CardHeader>
      <CardContent className="p-0 flex-1 overflow-hidden">
        <div className="flex flex-col h-full overflow-y-auto scrollbar-hide divide-y divide-zinc-800/50">
          {news.map((item: any, i: number) => (
            <a 
              key={i} 
              href={item.link} 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-5 flex flex-col gap-2 hover:bg-zinc-800/30 transition-colors group"
            >
              <h3 className="font-semibold text-zinc-200 group-hover:text-emerald-400 transition-colors line-clamp-2">
                {item.title}
              </h3>
              <div className="flex items-center justify-between mt-1 text-xs font-medium text-zinc-500">
                <span className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-300">
                    {item.publisher || "Source"}
                  </span>
                  <span>{formatDate(item.providerPublishTime)}</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-emerald-500" />
              </div>
            </a>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
