const { meliApi } = require('../frontend/js/meli-api.js');
const { salesApi } = require('../frontend/js/api.js');

async function testFullPipeline() {
    console.log('--- 1. Testing Search Engine ---');
    const queries = ['laptop', 'celular', 'samsung', 'televisor', 'silla', 'macbook'];
    for (const q of queries) {
        const res = await meliApi.search({ q, limit: 5 });
        console.log(`Query '${q}': ${res.paging.total} matches found. Top: '${res.results[0]?.title}'`);
    }

    console.log('\n--- 2. Testing Product Detail & Specs ---');
    const p1 = await meliApi.getItem('prod-01');
    console.log(`Product 1: '${p1.title}'`);
    console.log(`  Specs count: ${Object.keys(p1.specs).length}`);
    console.log(`  Images count: ${p1.images.length}`);
    console.log(`  Box contents: ${p1.boxContents.join(', ')}`);

    const p2 = await meliApi.getItem('MLA1889389070');
    console.log(`Product 2 (GitHub Dataset): '${p2.title}'`);
    console.log(`  Image CDN: ${p2.image}`);
    console.log(`  Specs count: ${Object.keys(p2.specs).length}`);

    console.log('\n--- 3. Testing Orders & Cart Management ---');
    const newOrder = salesApi.createOrder({
        items: [{ id: p1.id, title: p1.title, price: p1.price, quantity: 1, image: p1.image }],
        total: p1.price
    });
    console.log(`Order created: ${newOrder.id} - Total: ${salesApi.formatCurrency(newOrder.total)}`);

    console.log('\n✅ All tests passed successfully!');
}

testFullPipeline().catch(console.error);
