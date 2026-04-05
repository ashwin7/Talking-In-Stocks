import { Container } from "@/components/ui/container"
import { StockChart } from "@/components/stock-chart"
import { StockNews } from "@/components/stock-news"
import { StockFundamentals } from "@/components/stock-fundamentals"
import Link from "next/link"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { StockExternalLinks } from "@/components/stock-external-links"

export default async function StockDashboard({
  params,
}: {
  params: Promise<{ symbol: string }>
}) {
  const symbol = decodeURIComponent((await params).symbol).toUpperCase()

  return (
    <main className="min-h-screen bg-black relative pb-20">
      {/* Background gradients */}
      <div className="absolute top-0 left-0 w-full h-96 bg-zinc-900/40 bg-gradient-to-b from-zinc-900/80 to-transparent pointer-events-none" />
      <div className="absolute top-0 right-0 w-[500px] h-[300px] bg-emerald-600/10 blur-[100px] pointer-events-none" />

      <Container className="relative z-10 pt-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div className="space-y-4">
            <Link 
              href="/" 
              className="inline-flex items-center text-sm font-medium text-emerald-500 hover:text-emerald-400 transition-colors"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Search
            </Link>
            
            <div className="flex items-center gap-4">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
                {symbol}
              </h1>
              <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-sm font-semibold rounded uppercase tracking-wider">
                Equity
              </span>
            </div>
            <p className="text-zinc-400">Comprehensive real-time analysis and news.</p>
          </div>
          
          <div className="flex gap-3">
             <a 
               href={`https://finance.yahoo.com/quote/${symbol}`}
               target="_blank"
               rel="noopener noreferrer"
               className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-zinc-900 border border-zinc-800 text-sm font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all shadow-sm"
             >
               View on Yahoo Finance
               <ArrowUpRight className="ml-2 h-4 w-4 text-emerald-500" />
             </a>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Chart Column (Takes up 2/3 space on large screens) */}
          <div className="lg:col-span-2 space-y-6">
            <StockChart symbol={symbol} />
            <StockFundamentals symbol={symbol} />
          </div>

          {/* Right Sidebar Column (News & External Links) */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col lg:h-[600px] h-[500px]">
              <StockNews symbol={symbol} />
            </div>
            <StockExternalLinks symbol={symbol} />
          </div>

        </div>
      </Container>
    </main>
  )
}
