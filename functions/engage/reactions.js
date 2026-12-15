// Anonymous claps. /engage/* is public: it must not sit behind Cloudflare Access.
export { getReactions as onRequestGet, postReaction as onRequestPost } from '../../src/server/reactions.js';
