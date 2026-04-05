"use client"

import * as React from "react"
import { Search, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { searchStocks } from "@/app/actions/finance"
import { useDebounce } from "@/hooks/use-debounce"
import { Input } from "./ui/input"
import { cn } from "@/lib/utils"

export function SearchBox() {
  const [query, setQuery] = React.useState("")
  const [isOpen, setIsOpen] = React.useState(false)
  const debouncedQuery = useDebounce(query, 300)
  const router = useRouter()
  const wrapperRef = React.useRef<HTMLDivElement>(null)

  const { data: results, isFetching } = useQuery({
    queryKey: ["searchStocks", debouncedQuery],
    queryFn: () => searchStocks(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
  })

  // Handle outside click
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSelect = (symbol: string) => {
    setIsOpen(false)
    setQuery("")
    router.push(`/stock/${symbol}`)
  }

  return (
    <div ref={wrapperRef} className="relative w-full max-w-2xl mx-auto">
      <div className="relative group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-zinc-400 group-focus-within:text-emerald-500 transition-colors" />
        </div>
        <Input
          type="text"
          placeholder="Search for Indian stocks (e.g. RELIANCE.NS, TCS.BO)..."
          className="pl-12 pr-12 text-base sm:text-lg h-14 rounded-2xl border-zinc-800 bg-zinc-900/60 backdrop-blur-xl shadow-2xl focus-visible:ring-emerald-500/30"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
        />
        {isFetching && (
          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
            <Loader2 className="h-5 w-5 text-emerald-500 animate-spin" />
          </div>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && query.length >= 2 && (
        <div className="absolute top-16 left-0 right-0 z-50 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/95 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="max-h-80 overflow-y-auto scrollbar-hide py-2 text-zinc-100">
            {results && results.length > 0 ? (
              results.map((item: any) => (
                <button
                  key={item.symbol}
                  onClick={() => handleSelect(item.symbol)}
                  className="w-full px-6 py-3 text-left hover:bg-zinc-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors border-l-2 border-transparent hover:border-emerald-500"
                >
                  <div className="flex flex-col">
                    <span className="font-bold text-lg text-zinc-100">{item.symbol}</span>
                    <span className="text-sm text-zinc-400 truncate max-w-[200px] sm:max-w-md">{item.shortname}</span>
                  </div>
                  <span className="text-xs font-medium px-2 py-1 bg-zinc-800 text-zinc-300 rounded uppercase self-start sm:self-auto">
                    {item.exchange}
                  </span>
                </button>
              ))
            ) : !isFetching ? (
              <div className="px-6 py-8 text-center text-zinc-500">
                No stocks found for "{query}".
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}
