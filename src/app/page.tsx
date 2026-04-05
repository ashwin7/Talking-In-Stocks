import { Container } from "@/components/ui/container";
import { SearchBox } from "@/components/search-box";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-black selection:bg-emerald-500/30">
      
      {/* Background glowing effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-emerald-600/10 blur-[120px] rounded-[100%] pointer-events-none" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 blur-[100px] rounded-[100%] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-500/5 blur-[100px] rounded-[100%] pointer-events-none" />

      <Container className="relative z-10 flex flex-col items-center w-full max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-1000">
        
        {/* Hero Section */}
        <div className="text-center mb-10 space-y-6">
          <div className="inline-block px-3 py-1 mb-4 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs font-semibold uppercase tracking-wider backdrop-blur-md">
            Advanced Market Intelligence
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-zinc-200 to-zinc-500">
            Market Analysis <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-600">Reimagined</span>
          </h1>
          <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto font-medium">
            Search thousands of Indian stocks to access professional-grade charts, real-time news, and deep fundamental analysis.
          </p>
        </div>

        {/* Search Component */}
        <div className="w-full">
          <SearchBox />
        </div>
        
        {/* Feature Highlights */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-center sm:text-left text-sm text-zinc-500">
          <div className="bg-zinc-900/30 border border-zinc-800/50 p-4 rounded-xl backdrop-blur-sm">
            <span className="block font-medium text-zinc-300 mb-1">Advanced Charts</span>
            Interactive trendlines and indicators.
          </div>
          <div className="bg-zinc-900/30 border border-zinc-800/50 p-4 rounded-xl backdrop-blur-sm">
            <span className="block font-medium text-zinc-300 mb-1">Live News</span>
            Aggregated articles and updates.
          </div>
          <div className="bg-zinc-900/30 border border-zinc-800/50 p-4 rounded-xl backdrop-blur-sm">
            <span className="block font-medium text-zinc-300 mb-1">Fundamentals</span>
            Instant access to company profiles.
          </div>
        </div>

      </Container>
    </main>
  );
}
