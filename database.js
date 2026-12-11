require('dotenv').config();

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL.trim();
const supabaseKey = process.env.SUPABASE_KEY.trim();

console.log('URL de Supabase:', supabaseUrl);

const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = supabase;
