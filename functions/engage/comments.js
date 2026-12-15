// Public read of approved comments. Same response as GET /api/comments, which
// sits behind Cloudflare Access on the custom domain.
export { listComments as onRequestGet } from '../../src/server/comments.js';
