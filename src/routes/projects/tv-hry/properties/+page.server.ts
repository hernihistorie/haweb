import { redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";

// Left to the server: prerendering would also save a page under the address with the "#"
export const prerender = false;

// The list is a section of the games' page
export const load: PageServerLoad = ({ url }) => {
    redirect(308, url.pathname.replace(/[^/]+\/?$/, "games/#properties"));
};
