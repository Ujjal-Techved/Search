import puppeteer from 'puppeteer'
import cheerio from 'cheerio'
import { URL } from 'url'
import { env } from '../config/env'
import * as meilisearchService from './meilisearch.service'
import { updateDomainStatus, updateDomainCrawlInfo } from './domain.service'

// Define the page data structure
interface PageData {
  url: string
  title: string
  content: string
  links: string[]
}

// Queue for URLs to crawl
interface CrawlQueueItem {
  url: string
  depth: number
}

/**
 * Extract domain from URL
 */
function extractDomain(url: string): string {
  try {
    const parsedUrl = new URL(url)
    return parsedUrl.hostname
  } catch (error) {
    return ''
  }
}

/**
 * Normalize URL to prevent duplicate crawling
 */
function normalizeUrl(url: string, baseUrl: string): string {
  try {
    // Handle relative URLs
    const fullUrl = new URL(url, baseUrl)
    
    // Remove trailing slash, fragments and normalize to lowercase
    let normalized = fullUrl.toString()
      .replace(/#.*$/, '') // Remove fragments
      .toLowerCase()
    
    // Remove trailing slash if present
    if (normalized.endsWith('/')) {
      normalized = normalized.slice(0, -1)
    }
    
    return normalized
  } catch (error) {
    return ''
  }
}

/**
 * Check if URL should be crawled (same domain, not a file, etc.)
 */
function shouldCrawl(url: string, baseDomain: string): boolean {
  try {
    const parsedUrl = new URL(url)
    
    // Check if same domain
    if (parsedUrl.hostname !== baseDomain) {
      return false
    }
    
    // Skip files that are not web pages
    const fileExtensions = [
      '.pdf', '.jpg', '.jpeg', '.png', '.gif', '.doc', '.docx', 
      '.xls', '.xlsx', '.ppt', '.pptx', '.zip', '.rar', '.mp3', 
      '.mp4', '.avi', '.mov', '.wmv', '.flv', '.css', '.js'
    ]
    
    const path = parsedUrl.pathname.toLowerCase()
    if (fileExtensions.some(ext => path.endsWith(ext))) {
      return false
    }
    
    return true
  } catch (error) {
    return false
  }
}

/**
 * Extract content from a web page
 */
async function extractPageContent(url: string): Promise<PageData | null> {
  let browser
  try {
    // Launch browser
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    })
    
    // Open new page
    const page = await browser.newPage()
    
    // Set timeout for navigation
    await page.setDefaultNavigationTimeout(30000)
    
    // Navigate to URL
    await page.goto(url, { waitUntil: 'networkidle2' })
    
    // Get page HTML
    const html = await page.content()
    
    // Load HTML into cheerio
    const $ = cheerio.load(html)
    
    // Extract title
    const title = $('title').text().trim() || url
    
    // Extract main content
    // Remove script, style, nav, header, footer, and other non-content elements
    $('script, style, nav, header, footer, .header, .footer, .nav, .menu, .sidebar, .ad, .ads, .advertisement').remove()
    
    // Get text from body
    const content = $('body').text()
      .replace(/\s+/g, ' ')
      .trim()
    
    // Extract links
    const links: string[] = []
    $('a').each((_, element) => {
      const href = $(element).attr('href')
      if (href) {
        links.push(href)
      }
    })
    
    return {
      url,
      title,
      content,
      links
    }
  } catch (error) {
    console.error(`Error extracting content from ${url}:`, error)
    return null
  } finally {
    if (browser) {
      await browser.close()
    }
  }
}

/**
 * Crawl a domain and index its content
 */
export async function crawlDomain(domainId: number, domainUrl: string): Promise<void> {
  try {
    console.log(`Starting crawl for domain ${domainUrl} (ID: ${domainId})`)
    
    // Update domain status to crawling
    await updateDomainStatus(domainId, 'crawling')
    
    // Extract base domain
    const baseDomain = extractDomain(domainUrl)
    if (!baseDomain) {
      throw new Error(`Invalid domain URL: ${domainUrl}`)
    }
    
    // Initialize crawl variables
    const crawled = new Set<string>()
    const queue: CrawlQueueItem[] = [{ url: domainUrl, depth: 0 }]
    const maxPages = env.MAX_PAGES_PER_DOMAIN
    const maxDepth = env.CRAWL_DEPTH
    let pagesIndexed = 0
    
    // Get MeiliSearch index name
    const indexName = env.MEILISEARCH_INDEX_NAME
    
    // Initialize MeiliSearch index
    await meilisearchService.initializeIndex(indexName)
    
    // Delete existing documents for this domain
    await meilisearchService.deleteDocumentsByDomain(indexName, domainId)
    
    // Crawl pages
    while (queue.length > 0 && pagesIndexed < maxPages) {
      const { url, depth } = queue.shift()!
      
      // Skip if already crawled or max depth reached
      if (crawled.has(url) || depth > maxDepth) {
        continue
      }
      
      // Mark as crawled
      crawled.add(url)
      
      // Extract content
      const pageData = await extractPageContent(url)
      if (!pageData) {
        continue
      }
      
      // Index the page
      const document: meilisearchService.PageDocument = {
        id: `${domainId}-${pagesIndexed}`,
        url: pageData.url,
        title: pageData.title,
        content: pageData.content,
        domain_id: domainId,
        domain: domainUrl,
        crawled_at: new Date().toISOString()
      }
      
      await meilisearchService.addDocuments(indexName, [document])
      pagesIndexed++
      
      // Update domain crawl info periodically
      if (pagesIndexed % 10 === 0) {
        await updateDomainCrawlInfo(domainId, pagesIndexed, new Date())
      }
      
      // Add links to queue if not at max depth
      if (depth < maxDepth) {
        for (const link of pageData.links) {
          const normalizedLink = normalizeUrl(link, url)
          if (normalizedLink && shouldCrawl(normalizedLink, baseDomain) && !crawled.has(normalizedLink)) {
            queue.push({ url: normalizedLink, depth: depth + 1 })
          }
        }
      }
    }
    
    // Update domain status and crawl info
    await updateDomainStatus(domainId, 'indexed')
    await updateDomainCrawlInfo(domainId, pagesIndexed, new Date())
    
    console.log(`Completed crawl for domain ${domainUrl} (ID: ${domainId}). Indexed ${pagesIndexed} pages.`)
  } catch (error: any) {
    console.error(`Error crawling domain ${domainUrl} (ID: ${domainId}):`, error)
    
    // Update domain status to error
    await updateDomainStatus(domainId, 'error')
    
    throw error
  }
}

/**
 * Schedule next crawl for a domain
 */
export function scheduleNextCrawl(domainId: number, domainUrl: string): void {
  // Calculate next crawl time (7 days from now)
  const nextCrawl = new Date()
  nextCrawl.setDate(nextCrawl.getDate() + 7)
  
  // Update domain with next crawl time
  updateDomainCrawlInfo(domainId, undefined, undefined, nextCrawl)
    .catch(error => console.error(`Error scheduling next crawl for domain ${domainId}:`, error))
}
