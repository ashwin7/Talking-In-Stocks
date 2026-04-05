"use client"

import { useEffect, useState } from "react"
import { getExternalLinks } from "@/app/actions/finance"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ExternalLink, Layers, Loader2 } from "lucide-react"

export function StockExternalLinks({ symbol }: { symbol: string }) {
  const [links, setLinks] = useState<{ name: string, url: string }[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadLinks() {
      setIsLoading(true)
      try {
        const fetchedLinks = await getExternalLinks(symbol)
        setLinks(fetchedLinks)
      } catch (error) {
        console.error("Failed to load external links", error)
      } finally {
        setIsLoading(false)
      }
    }
    loadLinks()
  }, [symbol])

  return (
    <Card className="bg-zinc-900/50 border-zinc-800/50 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold flex items-center text-white">
          <Layers className="mr-2 h-5 w-5 text-emerald-500" />
          External Resources
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center py-6">
            <Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {links.map((link) => (
              <a
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between p-3 rounded-lg border border-zinc-800/50 bg-zinc-900/30 hover:bg-zinc-800/80 hover:border-zinc-700 transition-all"
              >
                <span className="text-sm font-medium text-zinc-300 group-hover:text-emerald-400 transition-colors">
                  {link.name}
                </span>
                <ExternalLink className="h-4 w-4 text-zinc-600 group-hover:text-emerald-500 transition-colors" />
              </a>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
