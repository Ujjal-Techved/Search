const { MeiliSearch } = require('meilisearch');

// Create a MeiliSearch client
const client = new MeiliSearch({
  host: 'http://localhost:7700',
  apiKey: ''
});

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
];

async function addTestDocuments() {
  try {
    const indexName = 'pages';
    console.log(`Adding test documents to index: ${indexName}`);
    
    // Get or create the index
    let index;
    try {
      index = client.index(indexName);
      console.log(`Using existing index: ${indexName}`);
    } catch (error) {
      console.log(`Creating index: ${indexName}`);
      await client.createIndex(indexName);
      index = client.index(indexName);
    }
    
    // Configure the index
    try {
      await index.updateSearchableAttributes([
        'title',
        'content',
        'url',
        'domain'
      ]);
      console.log('Updated searchable attributes');
      
      await index.updateFilterableAttributes([
        'domain_id',
        'domain'
      ]);
      console.log('Updated filterable attributes');
    } catch (error) {
      console.error('Error updating index settings:', error);
    }
    
    // Add documents
    try {
      const response = await index.addDocuments(documents);
      console.log('Documents added successfully:', response);
    } catch (error) {
      console.error('Error adding documents:', error);
    }
    
    // Get stats
    try {
      const stats = await index.getStats();
      console.log('Index stats:', stats);
    } catch (error) {
      console.error('Error getting stats:', error);
    }
  } catch (error) {
    console.error('Error in script:', error);
  }
}

// Run the function
addTestDocuments();
