import { MeiliSearch } from 'meilisearch'
import { env } from '../config/env'

// Create a MeiliSearch client
const client = new MeiliSearch({
  host: env.MEILISEARCH_HOST,
  apiKey: env.MEILISEARCH_API_KEY
})

// Sample documents to add to the index
const documents = [
  {
    id: 'test-1',
    url: 'https://example.com/page1',
    title: 'Getting Started with MeiliSearch',
    content: 'MeiliSearch is a powerful, fast, open-source, easy to use and deploy search engine. It provides an HTTP API that allows you to integrate it easily with any website or application.',
    domain_id: 1,
    domain: 'example.com',
    crawled_at: new Date().toISOString()
  },
  {
    id: 'test-2',
    url: 'https://example.com/page2',
    title: 'Advanced Search Features',
    content: 'MeiliSearch provides advanced search features like typo tolerance, filtering, and sorting. It also supports custom ranking rules to improve the relevance of search results.',
    domain_id: 1,
    domain: 'example.com',
    crawled_at: new Date().toISOString()
  },
  {
    id: 'test-3',
    url: 'https://docs.example.com/api',
    title: 'API Documentation',
    content: 'This page contains the complete API reference for MeiliSearch. Learn how to integrate MeiliSearch with your application using our RESTful API.',
    domain_id: 2,
    domain: 'docs.example.com',
    crawled_at: new Date().toISOString()
  },
  {
    id: 'test-4',
    url: 'https://blog.example.com/search-engines',
    title: 'Modern Search Engines Comparison',
    content: 'In this article, we compare different search engines including MeiliSearch, Elasticsearch, and Algolia. We discuss their features, performance, and use cases.',
    domain_id: 3,
    domain: 'blog.example.com',
    crawled_at: new Date().toISOString()
  },
  {
    id: 'test-5',
    url: 'https://example.com/tutorials',
    title: 'MeiliSearch Tutorials',
    content: 'Learn how to use MeiliSearch with step-by-step tutorials. Topics include installation, configuration, indexing documents, and performing searches.',
    domain_id: 1,
    domain: 'example.com',
    crawled_at: new Date().toISOString()
  }
]

async function addTestDocuments() {
  try {
    const indexName = env.MEILISEARCH_INDEX_NAME
    console.log(`Adding test documents to index: ${indexName}`)
    
    // Create the index if it doesn't exist
    try {
      await client.createIndex(indexName)
      console.log(`Index ${indexName} created`)
    } catch (error) {
      console.log(`Index ${indexName} already exists`)
    }
    
    // Configure the index
    const index = client.index(indexName)
    
    // Update searchable attributes
    await index.updateSearchableAttributes([
      'title',
      'content',
      'url',
      'domain'
    ])
    
    // Update filterable attributes
    await index.updateFilterableAttributes([
      'domain_id',
      'domain'
    ])
    
    // Add documents
    const response = await index.addDocuments(documents)
    console.log(`Documents added with task ID: ${response.taskUid}`)
    
    // No need to wait for task completion in this script
    console.log('Documents added to the index')
    
    // Get stats
    const stats = await index.getStats()
    console.log(`Index now contains ${stats.numberOfDocuments} documents`)
    
    console.log('Test documents added successfully')
  } catch (error) {
    console.error('Error adding test documents:', error)
  }
}

// Run the function
addTestDocuments()
