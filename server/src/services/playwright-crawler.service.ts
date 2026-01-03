import { chromium, Page } from 'playwright';
import { URL } from 'url';
import { env } from '../config/env';
import * as meilisearchService from './meilisearch.service';
import { updateDomainStatus, updateDomainCrawlInfo } from './domain.service';
import { extractPdfText } from './pdf.service';

// Define the page data structure
interface PageData {
  url: string;
  title: string;
  content: string;
}

// Queue for URLs to crawl
interface CrawlQueueItem {
  url: string;
  depth: number;
}

/**
 * Extract domain from URL
 */
function extractDomain(url: string): string {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.hostname;
  } catch (error) {
    return '';
  }
}

/**
 * Normalize URL to prevent duplicate crawling
 */
function normalizeUrl(baseUrl: string, href: string | null): string | null {
  if (!href) return null;
  
  try {
    // Handle relative URLs
    const fullUrl = new URL(href, baseUrl);
    
    // Remove fragments and normalize to lowercase
    let normalized = fullUrl.toString()
      .replace(/#.*$/, '') // Remove fragments
      .toLowerCase();
    
    // Remove trailing slash if present
    if (normalized.endsWith('/')) {
      normalized = normalized.slice(0, -1);
    }
    
    return normalized;
  } catch (error) {
    return null;
  }
}

/**
 * Check if URL should be crawled (same domain, not a file, etc.)
 */
function shouldCrawl(url: string, baseDomain: string): boolean {
  try {
    const parsedUrl = new URL(url);
    
    // Check if same domain
    if (parsedUrl.hostname !== baseDomain) {
      return false;
    }
    
    // Skip files that are not web pages or PDFs
    const fileExtensions = [
      '.jpg', '.jpeg', '.png', '.gif', '.doc', '.docx', 
      '.xls', '.xlsx', '.ppt', '.pptx', '.zip', '.rar', '.mp3', 
      '.mp4', '.avi', '.mov', '.wmv', '.flv', '.css', '.js'
    ];
    
    const path = parsedUrl.pathname.toLowerCase();
    if (fileExtensions.some(ext => path.endsWith(ext))) {
      return false;
    }
    
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Extract text content from a page
 */
async function extractText(page: Page): Promise<string> {
  return page.evaluate(() => {
    ['header', 'footer', 'nav', 'script', 'style', 'noscript']
      .forEach(tag =>
        document.querySelectorAll(tag).forEach(e => e.remove())
      );

    return document.body.innerText.replace(/\s+/g, ' ').trim();
  });
}

/**
 * Extract links from a page
 */
async function extractLinks(page: Page): Promise<(string | null)[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('a[href]'))
      .map(a => a.getAttribute('href'))
  );
}

/**
 * Crawl a domain and index its content using Playwright
 */
export async function crawlDomain(domainId: number, domainUrl: string): Promise<void> {
  const browser = await chromium.launch({
    headless: true
  });
  
  try {
    console.log(`Starting crawl for domain ${domainUrl} (ID: ${domainId})`);
    
    // Update domain status to crawling
    await updateDomainStatus(domainId, 'crawling');
    
    // Extract base domain
    const baseDomain = extractDomain(domainUrl);
    if (!baseDomain) {
      throw new Error(`Invalid domain URL: ${domainUrl}`);
    }
    
    // Initialize crawl variables
    const visited = new Set<string>();
    const queue: CrawlQueueItem[] = [{ url: domainUrl, depth: 0 }];
    const maxPages = env.MAX_PAGES_PER_DOMAIN;
    const maxDepth = env.CRAWL_DEPTH;
    let pagesIndexed = 0;
    
    // Get MeiliSearch index name
    const indexName = env.MEILISEARCH_INDEX_NAME;
    
    // Initialize MeiliSearch index
    await meilisearchService.initializeIndex(indexName);
    
    // Delete existing documents for this domain
    await meilisearchService.deleteDocumentsByDomain(indexName, domainId);
    
    // Create a browser context
    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) MiliSearch Crawler'
    });
    
    // Crawl pages
    while (queue.length > 0 && pagesIndexed < maxPages) {
      const { url, depth } = queue.shift()!;
      
      // Skip if already visited or max depth reached
      if (visited.has(url) || depth > maxDepth) {
        continue;
      }
      
      // Mark as visited
      visited.add(url);
      console.log(`Crawling: ${url}`);
      
      // Check if URL is a PDF
      if (url.toLowerCase().endsWith('.pdf')) {
        try {
          // Extract PDF text
          const pdfText = await extractPdfText(url);
          if (pdfText && pdfText.length > 100) {
            // Index the PDF content
            const document: meilisearchService.PageDocument = {
              id: `${domainId}-pdf-${pagesIndexed}`,
              url: url,
              title: url.split('/').pop() || url,
              content: pdfText,
              domain_id: domainId,
              domain: domainUrl,
              crawled_at: new Date().toISOString()
            };
            
            await meilisearchService.addDocuments(indexName, [document]);
            pagesIndexed++;
            
            // Update domain crawl info periodically
            if (pagesIndexed % 10 === 0) {
              await updateDomainCrawlInfo(domainId, pagesIndexed, new Date());
            }
          }
        } catch (error) {
          console.error(`Failed to process PDF: ${url}`, error);
        }
        
        continue;
      }
      
      // Process web page
      const page = await context.newPage();
      try {
        // Navigate to the page
        await page.goto(url, {
          waitUntil: 'domcontentloaded',
          timeout: 30000
        });
        
        // Extract text content
        const content = await extractText(page);
        
        // Skip pages with minimal content
        if (content.length < 100) {
          await page.close();
          continue;
        }
        
        // Get page title
        const title = await page.title() || url;
        
        // Index the page
        const document: meilisearchService.PageDocument = {
          id: `${domainId}-${pagesIndexed}`,
          url: url,
          title: title,
          content: content,
          domain_id: domainId,
          domain: domainUrl,
          crawled_at: new Date().toISOString()
        };
        
        await meilisearchService.addDocuments(indexName, [document]);
        pagesIndexed++;
        
        // Update domain crawl info periodically
        if (pagesIndexed % 10 === 0) {
          await updateDomainCrawlInfo(domainId, pagesIndexed, new Date());
        }
        
        // Extract links if not at max depth
        if (depth < maxDepth) {
          const links = await extractLinks(page);
          
          for (const link of links) {
            const normalizedLink = normalizeUrl(url, link);
            
            if (normalizedLink) {
              // Handle PDF links
              if (normalizedLink.toLowerCase().endsWith('.pdf')) {
                if (!visited.has(normalizedLink)) {
                  queue.push({ url: normalizedLink, depth: depth + 1 });
                }
              } 
              // Handle regular web page links
              else if (shouldCrawl(normalizedLink, baseDomain) && !visited.has(normalizedLink)) {
                queue.push({ url: normalizedLink, depth: depth + 1 });
              }
            }
          }
        }
      } catch (error) {
        console.error(`Failed to process: ${url}`, error);
      } finally {
        await page.close();
        // Rate limiting to avoid overloading the server
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
    
    // Update domain status and crawl info
    await updateDomainStatus(domainId, 'indexed');
    await updateDomainCrawlInfo(domainId, pagesIndexed, new Date());
    
    console.log(`Completed crawl for domain ${domainUrl} (ID: ${domainId}). Indexed ${pagesIndexed} pages.`);
    
    // Schedule next crawl
    scheduleNextCrawl(domainId, domainUrl);
    
  } catch (error: any) {
    console.error(`Error crawling domain ${domainUrl} (ID: ${domainId}):`, error);
    
    // Update domain status to error
    await updateDomainStatus(domainId, 'error');
    
    throw error;
  } finally {
    await browser.close();
  }
}

/**
 * Schedule next crawl for a domain
 */
export function scheduleNextCrawl(domainId: number, domainUrl: string): void {
  // Calculate next crawl time (7 days from now)
  const nextCrawl = new Date();
  nextCrawl.setDate(nextCrawl.getDate() + 7);
  
  // Update domain with next crawl time
  updateDomainCrawlInfo(domainId, undefined, undefined, nextCrawl)
    .catch(error => console.error(`Error scheduling next crawl for domain ${domainId}:`, error));
}
