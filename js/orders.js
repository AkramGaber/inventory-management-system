import DB from "./db.js";
import utils from "./utils.js";
const { generateUniqueId, 
    generateNextId, 
    formatDate, 
    formatCurrency, 
    showToast, 
    confirmDelete, 
    logAction } = utils;
import { injectPageContent } from "./navbar.js";
import { injectPageContent } from "./navbar.js";

const supplierSelect = document.querySelector("#supplierSelect");
const productSelect = document.querySelector("#productSelect");
const createOrderBtn = document.querySelector("#createBtn");
// TESTING
DB.seed();

// ? Rendering supplier & product options:
function renderSupplierOptions() {
  const suppliers = DB.getSuppliers();
  supplierSelect.innerHTML = "";

  if (suppliers && suppliers.length > 0) {
    supplierSelect.insertAdjacentHTML(
      "beforeend",
      `<option value="">Select supplier</option>`,
    );
    suppliers.forEach((supplier) => {
      const optionHtml = `<option value='${supplier.id}'>${supplier.name}</option>`;
      supplierSelect.insertAdjacentHTML("beforeend", optionHtml);
    });
  } else {
    supplierSelect.innerHTML = `<option value="">No suppliers available</option>`;
  }
}
function renderProductOptions(supplierId = "") {
  const products = DB.getProducts();
  productSelect.innerHTML = "";

  if (!supplierId) {
    productSelect.innerHTML = `<option value="">Please select supplier first</option>`;
    return;
  }
  // * Getting only the supplier's products for rendering:
  const supplierProducts = products.filter(
    (product) => product.supplierId === supplierId,
  );

  if (supplierProducts.length > 0) {
    supplierProducts.forEach((product) => {
      const optionHtml = `<option value='${product.id}'>${product.name}</option>`;
      productSelect.insertAdjacentHTML("beforeend", optionHtml);
    });
  } else {
    productSelect.innerHTML = `<option value="">No products available for this supplier</option>`;
  }
}

function onSupplierChange(event) {
  renderProductOptions(event.target.value);
}
// ? Making sure date input is right:
function setMinDate() {
  const today = new Date();
  const formattedDate = today.toISOString().split("T")[0];
  const minDateInput = document.querySelector("#minDateField");
  const maxDateInput = document.querySelector("#maxDateField");
  minDateInput.setAttribute("min", formattedDate);
  minDateInput.setAttribute("value", formattedDate);
  maxDateInput.setAttribute("min", formattedDate);
}

// * To avoid multiple eventlisteners for one button:
function caller() {
  renderSupplierOptions();
  renderProductOptions();
  setMinDate();
}
caller();

supplierSelect.addEventListener("change", onSupplierChange);
if (createOrderBtn) {
  createOrderBtn.addEventListener("click", caller);
}

// Inject the page content into the navbar wrapper
document.addEventListener("DOMContentLoaded", () => {
  const contentContainer = document.querySelector("#injected");
  if (contentContainer) {
    injectPageContent(contentContainer);
  }
});
