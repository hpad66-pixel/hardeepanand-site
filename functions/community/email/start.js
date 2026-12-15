import { emailStart } from '../../../src/server/reader-auth.js';
export const onRequestPost = context => emailStart(context);
