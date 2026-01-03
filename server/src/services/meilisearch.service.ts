import { MeiliSearch } from 'meilisearch'
import { env } from '../config/env'

// Default MeiliSearch configuration
const MEILISEARCH_HOST = env.MEILISEARCH_HOST || 'http://localhost:7700'
const MEILISEARCH_API_KEY = env.MEILISEARCH_API_KEY || ''

// Initialize MeiliSearch client
const client = new MeiliSearch({
  host: MEILISEARCH_HOST,
  apiKey: MEILISEARCH_API_KEY
})

// Define document types
export interface PageDocument {
  id: string
  url: string
  title: string
  content: string
  domain_id: number
  domain: string
  crawled_at: string
}

/**
 * Check if an index exists
 */
export async function indexExists(indexName: string): Promise<boolean> {
  try {
    const indexes = await client.getIndexes()
    return indexes.results.some(index => index.uid === indexName)
  } catch (error) {
    console.error(`Error checking if index ${indexName} exists:`, error)
    return false
  }
}

/**
 * Create an index if it doesn't exist
 */
export async function createIndexIfNotExists(indexName: string): Promise<void> {
  try {
    const exists = await indexExists(indexName)
    if (!exists) {
      await client.createIndex(indexName)
      console.log(`Index ${indexName} created successfully`)
    }
  } catch (error) {
    console.error(`Error creating index ${indexName}:`, error)
    throw error
  }
}

/**
 * Initialize the index with proper settings
 */
export async function initializeIndex(indexName: string): Promise<void> {
  try {
    // Create the index if it doesn't exist
    await createIndexIfNotExists(indexName)
    
    const index = client.index(indexName)
    
    // Configure searchable attributes
    await index.updateSearchableAttributes([
      'title',
      'content',
      'url',
      'domain'
    ])

    // Configure filterable attributes
    await index.updateFilterableAttributes([
      'domain_id',
      'domain'
    ])

    // Configure sortable attributes
    await index.updateSortableAttributes([
      'crawled_at'
    ])

    console.log(`Index ${indexName} initialized successfully`)
  } catch (error) {
    console.error(`Error initializing index ${indexName}:`, error)
    throw error
  }
}

/**
 * Add documents to the index
 */
export async function addDocuments(indexName: string, documents: PageDocument[]): Promise<void> {
  try {
    const index = client.index(indexName)
    await index.addDocuments(documents)
    console.log(`Added ${documents.length} documents to index ${indexName}`)
  } catch (error) {
    console.error(`Error adding documents to index ${indexName}:`, error)
    throw error
  }
}

/**
 * Search the index
 */
export async function search(
  indexName: string, 
  query: string, 
  options: { 
    filter?: string, 
    limit?: number, 
    offset?: number 
  } = {}
) {
  try {
    const index = client.index(indexName)
    const searchResults = await index.search(query, {
      filter: options.filter,
      limit: options.limit || 20,
      offset: options.offset || 0
    })
    
    return searchResults
  } catch (error) {
    console.error(`Error searching index ${indexName}:`, error)
    throw error
  }
}

/**
 * Delete documents from the index
 */
export async function deleteDocuments(indexName: string, documentIds: string[]): Promise<void> {
  try {
    const index = client.index(indexName)
    await index.deleteDocuments(documentIds)
    console.log(`Deleted ${documentIds.length} documents from index ${indexName}`)
  } catch (error) {
    console.error(`Error deleting documents from index ${indexName}:`, error)
    throw error
  }
}

/**
 * Delete documents by domain
 */
export async function deleteDocumentsByDomain(indexName: string, domainId: number): Promise<void> {
  try {
    // Check if the index exists first
    const exists = await indexExists(indexName)
    if (!exists) {
      console.log(`Index ${indexName} does not exist yet, no documents to delete`)
      return
    }
    
    // First, search for documents with the domain filter
    const index = client.index(indexName)
    const searchResults = await index.search('', {
      filter: [`domain_id = ${domainId}`],
      limit: 1000 // Get as many as possible
    })
    
    // Extract document IDs
    const documentIds = searchResults.hits.map((hit: any) => hit.id)
    
    // Delete the documents if any found
    if (documentIds.length > 0) {
      await index.deleteDocuments(documentIds)
      console.log(`Deleted ${documentIds.length} documents for domain ID ${domainId} from index ${indexName}`)
    } else {
      console.log(`No documents found for domain ID ${domainId} in index ${indexName}`)
    }
  } catch (error: any) {
    // If the error is that the index doesn't exist, that's fine
    if (error.message && error.message.includes('Index not found')) {
      console.log(`Index ${indexName} does not exist yet, no documents to delete`)
      return
    }
    
    console.error(`Error deleting documents for domain ID ${domainId} from index ${indexName}:`, error)
    throw error
  }
}

/**
 * Get index stats
 */
export async function getIndexStats(indexName: string) {
  try {
    const index = client.index(indexName)
    return await index.getStats()
  } catch (error) {
    console.error(`Error getting stats for index ${indexName}:`, error)
    throw error
  }
}
