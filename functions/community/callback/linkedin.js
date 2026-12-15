// LinkedIn sends the reader back here after they sign in.
import { readerCallback } from '../../../src/server/reader-auth.js';
export const onRequestGet = context => readerCallback(context);
