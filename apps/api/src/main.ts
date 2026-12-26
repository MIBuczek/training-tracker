import { createServer } from 'node:http';

const server = createServer((_request, response) => {
  response.writeHead(200, { 'content-type': 'application/json' });
  response.end(JSON.stringify({ service: 'training-tracker-api', status: 'ok' }));
});

server.listen(3000, () => {
  console.log('Training Tracker API listening on http://localhost:3000');
});
