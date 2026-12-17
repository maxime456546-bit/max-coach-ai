// Retired endpoint for older app versions. No database or push access.
Deno.serve(() => new Response(null, {status:410}));
