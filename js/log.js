import DB from "./db.js";
import utils from "./utils.js";
import { injectPageContent } from "./navbar.js";

const tableBody = document.querySelector("#tableBody");
const moduleSelect = document.querySelector("#moduleSelect");

function renderTableBody() {
  const selectedModule = moduleSelect.value;
  const allLogs = DB.getLog();
  tableBody.innerHTML = ``;

  // * Checking the selected module and filtering based on the action included:
  const filteredLogs =
    selectedModule === "all"
      ? allLogs
      : allLogs.filter((log) => log.action.includes(selectedModule));

  // * Checking if no logs exist:
  if (filteredLogs.length === 0) {
    const html = ` <tr id="noLogsRow">
                    <td class="text-center text-muted py-5" colspan="5">
                      <i class="bi-inbox display-4 d-block mb-3"></i>
                      No activity logs found
                    </td>
                  </tr>`;
    tableBody.innerHTML = html;
  }

  // * Logs should be rendered in reverse order as the latest is always the top most:
  [...filteredLogs].reverse().forEach((log) => {
    const row = document.createElement("tr");

    let badgeClass = "";
    const actionType = log.action.split("_")[1];

    if (["ADDED", "CREATED", "RECEIVED"].includes(actionType)) {
      badgeClass = "bg-success";
    } else if (["CANCELLED", "DELETED"].includes(actionType)) {
      badgeClass = "bg-danger";
    } else if (actionType === "UPDATED") {
      badgeClass = "bg-info";
    } else if (actionType === "ADJUSTED") {
      badgeClass = "bg-secondary";
    } else {
      badgeClass = "bg-dark";
    }

    row.innerHTML = `
  <td>${utils.formatDate(log.createdAt)}</td>
  <td><span class="text-muted ">${log.action.split("_")[0]}</span></td>
  <td><span class='badge  ${badgeClass}'>${actionType}</span></td>
  <td>${log.message}</td>
  <td><i class='bi bi-person-circle me-1'></i>Admin</td>
`;
    tableBody.appendChild(row);
  });
}

moduleSelect.addEventListener("change", renderTableBody);

//-------------------------------------------------------------------
// Initializing the page:
function init() {
  if (DB.getLog().length === 0) {
  }
  renderTableBody();
}
init();
// Inject the page content into the navbar wrapper
document.addEventListener("DOMContentLoaded", () => {
  const contentContainer = document.querySelector("#injected");
  if (contentContainer) {
    injectPageContent(contentContainer);
  }
});
