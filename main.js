// Import the server configuration from the application folder
import server from "./app/server.js";

// Start the web server using Deno
Deno.serve(server);