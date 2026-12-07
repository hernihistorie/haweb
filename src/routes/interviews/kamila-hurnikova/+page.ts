import { interviewPageLoad, isInterviewShown } from "#lib/interviews.js";
import { data } from "./interview";
import type { PageLoad } from "./$types";

// The prerender step cannot make a page that gives 404. The server makes the 404 page.
export const prerender = isInterviewShown(data);

export const load: PageLoad = () => interviewPageLoad(data);
