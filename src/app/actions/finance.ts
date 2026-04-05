"use server"

import YahooFinance from 'yahoo-finance2'
import Parser from 'rss-parser'

const yahooFinance = new YahooFinance()
const parser = new Parser()

export async function searchStocks(query: string) {
  if (!query || query.length < 2) return []

  try {
    const results: any = await yahooFinance.search(query, {
      newsCount: 0,
    })

    return results.quotes
      .filter((q: any) => q.isYahooFinance === true && (q.quoteType === "EQUITY" || q.quoteType === "ETF"))
      .filter((q: any) => q.symbol.endsWith('.NS') || q.symbol.endsWith('.BO'))
      .slice(0, 8)
      .map((q: any) => ({
        symbol: q.symbol,
        shortname: q.shortname || q.longname,
        exchange: q.exchange,
        type: q.quoteType,
      }))
  } catch (error) {
    console.error("Failed to search stocks:", error)
    return []
  }
}

export async function getStockProfiles(symbol: string) {
  if (!symbol) return null
  
  try {
    const result = await yahooFinance.quoteSummary(symbol, {
      modules: ['price', 'summaryDetail', 'assetProfile', 'defaultKeyStatistics']
    })

    return result
  } catch (error) {
    console.error(`Failed to fetch profile for ${symbol}:`, error)
    return null
  }
}

export async function getStockNews(symbol: string) {
  if (!symbol) return []
  
  try {
    const cleanSymbol = symbol.split('.')[0]
    const query = `"${cleanSymbol}" stock when:7d`
    const googleNewsUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-IN&gl=IN&ceid=IN:en`
    
    // Fetch both sources concurrently
    const [googleRes, yahooRes] = await Promise.allSettled([
      parser.parseURL(googleNewsUrl),
      yahooFinance.search(symbol, { quotesCount: 0, newsCount: 15 })
    ])
    
    let mixedNews: any[] = []

    // Process Google News
    if (googleRes.status === 'fulfilled' && googleRes.value?.items) {
      const googleItems = googleRes.value.items.map((item: any) => {
        let formattedTitle = item.title || "News Article"
        let publisher = item.source || "Google News"
        
        const parts = formattedTitle.split(' - ')
        if (parts.length > 1) {
          const lastPart = parts.pop()
          if (lastPart) {
            publisher = lastPart.trim()
            formattedTitle = parts.join(' - ').trim()
          }
        }

        return {
          title: formattedTitle,
          link: item.link,
          publisher: publisher,
          providerPublishTime: item.pubDate,
          source: 'Google',
        }
      })
      mixedNews.push(...googleItems)
    }

    // Process Yahoo Finance News
    if (yahooRes.status === 'fulfilled' && (yahooRes.value as any)?.news) {
      const yahooItems = ((yahooRes.value as any).news || [])
        .filter((item: any) => item.relatedTickers?.includes(symbol))
        .map((item: any) => ({
          title: item.title,
          link: item.link,
          publisher: item.publisher || "Yahoo Finance",
          providerPublishTime: item.providerPublishTime,
          source: 'Yahoo',
        }))
      mixedNews.push(...yahooItems)
    }

    // Deduplicate by strict exact title to avoid Google/Yahoo overlapping identically
    const seenTitles = new Set()
    mixedNews = mixedNews.filter(item => {
      const lower = item.title.toLowerCase().trim()
      if (seenTitles.has(lower)) return false
      seenTitles.add(lower)
      return true
    })

    // Sort descending by date (newest first)
    mixedNews.sort((a, b) => {
      const dateA = new Date(a.providerPublishTime || 0).getTime()
      const dateB = new Date(b.providerPublishTime || 0).getTime()
      return dateB - dateA
    })

    return mixedNews.slice(0, 15)
  } catch (error) {
    console.error(`Failed to fetch news for ${symbol}:`, error)
    return []
  }
}

export async function getExternalLinks(symbol: string) {
  const cleanSymbol = symbol.split('.')[0]
  
  const links = [
    { name: "NSE", url: `https://www.nseindia.com/get-quotes/equity?symbol=${cleanSymbol}` },
    { name: "Screener.in", url: `https://www.screener.in/company/${cleanSymbol}/consolidated/` },
    { name: "Groww", url: `https://groww.in/search?q=${cleanSymbol}` },
    { name: "Trendlyne", url: `https://trendlyne.com/equity/${cleanSymbol}/stock/` },
    { name: "The Hindu BusinessLine", url: `https://www.thehindubusinessline.com/search/?q=${encodeURIComponent(cleanSymbol)}` }
  ]

  // Dynamically resolve Tickertape
  try {
    const ttRes = await fetch(`https://api.tickertape.in/search?text=${cleanSymbol}&types=stock,etf`)
    const ttData = await ttRes.json()
    const ttStock = ttData?.data?.stocks?.[0]
    if (ttStock && ttStock.slug) {
      links.push({ name: "Tickertape", url: `https://www.tickertape.in${ttStock.slug}` })
    } else {
      links.push({ name: "Tickertape", url: `https://www.tickertape.in/search?text=${cleanSymbol}` })
    }
  } catch (e) {
    links.push({ name: "Tickertape", url: `https://www.tickertape.in/search?text=${cleanSymbol}` })
  }

  // Dynamically resolve Moneycontrol
  try {
    const mcRes = await fetch(`https://www.moneycontrol.com/mccode/common/autosuggestion_solr.php?query=${cleanSymbol}&type=1&format=json`)
    const mcText = await mcRes.text()
    if (mcText && mcText.startsWith('[')) {
      const mcData = JSON.parse(mcText)
      const mcStock = mcData?.[0]
      if (mcStock && mcStock.link_src) {
        links.push({ name: "Moneycontrol", url: mcStock.link_src })
      } else {
        links.push({ name: "Moneycontrol", url: `https://www.moneycontrol.com/news/tags/${cleanSymbol.toLowerCase()}.html` })
      }
    } else {
      links.push({ name: "Moneycontrol", url: `https://www.moneycontrol.com/news/tags/${cleanSymbol.toLowerCase()}.html` })
    }
  } catch (e) {
    links.push({ name: "Moneycontrol", url: `https://www.moneycontrol.com/news/tags/${cleanSymbol.toLowerCase()}.html` })
  }

  // Sort them so they are in consistent order or user's requested order
  const order = [
    "Moneycontrol", "Groww", "Tickertape", "NSE", "Screener.in", "Trendlyne", "The Hindu BusinessLine"
  ]
  links.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name))

  return links
}

export async function getInrUsdRate() {
  try {
    const result = await yahooFinance.quote('USDINR=X')
    return result.regularMarketPrice || 83.0 // Fallback if regularMarketPrice is missing
  } catch (error) {
    console.error("Failed to fetch exchange rate:", error)
    return 83.0 // Reasonable fallback if API fails
  }
}
