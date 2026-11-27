// Import the shared page renderer and homepage view
import render from "../render.js";
import homeView from "../views/home.js";

// Import authentication and authorization functions
import { getAuthenticatedUser, hasManagementAccess } from "../utils/auth.js";

// Handle requests for displaying the homepage
export default async function homeController({request}) {

    // Identify the currently authenticated user, if one exists
    const user = await getAuthenticatedUser(request);

    // Determine whether the user has permission to manage hotel records
    const canManage = hasManagementAccess(user);

    // Render the homepage with the shared layout and user access information
    return render(() => homeView(), canManage, user);
}