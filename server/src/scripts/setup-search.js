const { MeiliSearch } = require('meilisearch');

// Create a MeiliSearch client
const client = new MeiliSearch({
  host: 'http://localhost:7700'
});

// Sample documents
const documents = [
  {
    id: 'doc-1',
    url: 'https://example.com/page1',
    title: 'Getting Started with MeiliSearch',
    content: 'MeiliSearch is a powerful, fast, open-source search engine. It provides an HTTP API for easy integration.',
    domain_id: 1,
    domain: 'example.com',
    crawled_at: new Date().toISOString()
  },
  {
    id: 'doc-2',
    url: 'https://example.com/page2',
    title: 'Advanced Search Features',
    content: 'Learn about advanced features like typo tolerance, filtering, and custom ranking rules.',
    domain_id: 1,
    domain: 'example.com',
    crawled_at: new Date().toISOString()
  },
  {
    id: 'doc-3',
    url: 'https://docs.example.com/api',
    title: 'API Documentation',
    content: 'Complete API reference for integrating MeiliSearch with your application.',
    domain_id: 2,
    domain: 'docs.example.com',
    crawled_at: new Date().toISOString()
  }
];

async function setupSearch() {
  try {
    // Create a new index with primary key
    console.log('Creating index...');
    await client.createIndex('pages', { primaryKey: 'id' });
    console.log('Index created');
    
    const index = client.index('pages');
    
    // Configure the index
    console.log('Configuring index...');
    await index.updateSettings({
      searchableAttributes: ['title', 'content', 'url', 'domain'],
      filterableAttributes: ['domain_id', 'domain'],
      sortableAttributes: ['crawled_at']
    });
    console.log('Index configured');
    
    // Add documents
    console.log('Adding documents...');
    await index.addDocuments(documents);
    console.log('Documents added');
    
    // Wait for indexing to complete
    console.log('Waiting for indexing to complete...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test search
    console.log('Testing search...');
    const searchResults = await index.search('search');
    console.log('Search results:', JSON.stringify(searchResults, null, 2));
    
    // Get stats
    const stats = await index.getStats();
    console.log('Index stats:', stats);
    
    console.log('Search setup complete');
  } catch (error) {
    console.error('Error setting up search:', error);
  }
}

setupSearch();
