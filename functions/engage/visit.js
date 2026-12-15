// Records a page visit for the owner's analytics.
// It lives under /engage/ because /api/* sits behind the studio sign-in on the live
// site, which silently blocked every visitor's visit from being counted.
import { analyticsEventRequest } from '../../src/server/analytics.js';

export const onRequestPost = analyticsEventRequest;
