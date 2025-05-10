import { generateReceipt } from '../utils/generateReceipt.js';

const testOrderData = {
    payment_intent: "SB_sell" + Date.now(),
    title: "Professional Web Development",
    category: "Web Development",
    price: 99.99,
    buyerName: "John Doe",
    buyerEmail: "john@example.com",
    sellerName: "Jane Smith",
    sellerEmail: "jane@example.com"
};

const testReceiptGeneration = async () => {
    try {
        console.log('Starting receipt generation test...');
        console.log('Test order data:', testOrderData);
        
        const receiptUrl = await generateReceipt(testOrderData);
        console.log('Receipt generated and uploaded successfully!');
        console.log('Receipt URL:', receiptUrl);
    } catch (error) {
        console.error('Receipt generation test failed:', error);
    }
};

testReceiptGeneration();