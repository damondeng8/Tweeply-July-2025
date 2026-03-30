import { NextResponse } from 'next/server';

export async function GET() {
  try {
    console.log('Testing Twitter API import methods...');
    
    // Method 1: Direct require
    try {
      const twitter1 = require('twitter-api-v2');
      console.log('Method 1 success:', Object.keys(twitter1));
    } catch (e) {
      console.log('Method 1 failed:', e);
    }
    
    // Method 2: Destructured require
    try {
      const { TwitterApi } = require('twitter-api-v2');
      console.log('Method 2 success:', typeof TwitterApi);
    } catch (e) {
      console.log('Method 2 failed:', e);
    }
    
    // Method 3: Default import
    try {
      const TwitterApi = require('twitter-api-v2').default;
      console.log('Method 3 success:', typeof TwitterApi);
    } catch (e) {
      console.log('Method 3 failed:', e);
    }
    
    // Method 4: Check actual exports
    const module = require('twitter-api-v2');
    
    return NextResponse.json({
      success: true,
      exports: Object.keys(module),
      hasTwitterApi: 'TwitterApi' in module,
      hasDefault: 'default' in module,
      moduleType: typeof module,
    });
    
  } catch (error) {
    return NextResponse.json({
      error: 'Import test failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 