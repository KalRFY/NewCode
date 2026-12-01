require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

async function createBucket() {
    console.log('Connecting to Supabase...');
    const supabase = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_SERVICE_KEY
    );

    console.log('Checking if chat-files bucket exists...');
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    
    if (listError) {
        console.error('Error listing buckets:', listError);
        return;
    }

    const exists = buckets.some(b => b.name === 'chat-files');
    if (exists) {
        console.log('✅ Bucket "chat-files" already exists!');
        return;
    }

    console.log('Creating public bucket "chat-files"...');
    const { data, error } = await supabase.storage.createBucket('chat-files', {
        public: true,
        fileSizeLimit: 10485760, // 10MB
    });

    if (error) {
        console.error('❌ Failed to create bucket:', error);
    } else {
        console.log('✅ Bucket "chat-files" created successfully!');
    }
}

createBucket();
