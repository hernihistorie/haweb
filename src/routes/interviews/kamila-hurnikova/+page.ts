import { interviewPageLoad, isInterviewShown } from "#lib/interviews.js";
import { data } from "./interview";
import type { PageLoad } from "./$types";

export const prerender = isInterviewShown(data);

export const load: PageLoad = () => interviewPageLoad(data);
