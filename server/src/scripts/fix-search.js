const { MeiliSearch } = require('meilisearch');

// Create a MeiliSearch client
const client = new MeiliSearch({
  host: 'http://localhost:7700'
});

// Test document
const document = {
  id: 'doc-1',
  url: 'https://example.com/test',
  title: 'Test Document',
  content: 'This is a test document for MeiliSearch',
  domain_id: 1,
  domain: 'example.com',
  crawled_at: new Date().toISOString()
};

async function fixSearch() {
  try {
    // Check if index exists
    console.log('Checking indexes...');
    const indexes = await client.getIndexes();
    console.log('Available indexes:', indexes);
    
    // Get or create the pages index
    let pagesIndex;
    try {
      pagesIndex = client.index('pages');
      console.log('Using existing index: pages');
    } catch (error) {
      console.log('Creating index: pages');
      await client.createIndex('pages');
      pagesIndex = client.index('pages');
    }
    
    // Add a test document
    console.log('Adding test document...');
    const result = await pagesIndex.addDocuments([document]);
    console.log('Document added:', result);
    
    // Wait a moment for indexing
    console.log('Waiting for indexing...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Try to search
    console.log('Testing search...');
    const searchResult = await pagesIndex.search('test');
    console.log('Search result:', JSON.stringify(searchResult, null, 2));
    
    // Get stats
    console.log('Getting stats...');
    const stats = await pagesIndex.getStats();
    console.log('Index stats:', stats);
    
    console.log('Search functionality check complete');
  } catch (error) {
    console.error('Error:', error);
  }
}

fixSearch();
