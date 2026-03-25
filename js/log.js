import DB from "./db.js";
import utils from "./utils.js";
import { injectPageContent } from "./navbar.js";

//-------------------------------------------------------------------
// Initializing the page:

// Inject the page content into the navbar wrapper
document.addEventListener("DOMContentLoaded", () => {
  const contentContainer = document.querySelector("#injected");
  if (contentContainer) {
    injectPageContent(contentContainer);
  }
});
