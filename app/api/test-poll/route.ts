export async function GET() {
  // Only allow in development
  if (process.env.NODE_ENV !== 'development') {
    return new Response('Not available in production', { status: 404 });
  }

  try {
    const response = await fetch('http://localhost:3000/api/cron/poll', {
      headers: {
        'Authorization': `Bearer ${process.env.CRON_SECRET}`
      }
    });
    
    const text = await response.text();
    
    return new Response(
      JSON.stringify({ 
        status: response.status, 
        message: text,
        timestamp: new Date().toISOString()
      }), 
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: 'Failed to trigger poll' }), 
      { status: 500 }
    );
  }
} 