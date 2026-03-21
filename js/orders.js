import DB from "./db.js";
import utils from "./utils.js";

const supplierSelect = document.querySelector("#supplierSelect");
const productSelect = document.querySelector("#productSelect");
const createOrderBtn = document.querySelector("#createBtn");
DB.seed();

//? Function rendering options for suppliers & products:
function renderSupplierOptions() {
  let suppliers = DB.getSuppliers();
  supplierSelect.innerHTML = "";
  // todo: Showing products based on supplier chosen:

  if (suppliers && suppliers.length > 0) {
    suppliers.forEach((supplier) => {
      const optionHtml = `<option value='${supplier.id}'>${supplier.name}</option>`;

      supplierSelect.insertAdjacentHTML("beforeend", optionHtml);
    });
  } else {
    supplierSelect.innerHTML = `<option value="">No suppliers available</option>`;
  }
}
// function showSupplierProducts() {
//   let supplierProducts = [];
//   supplierSelect.addEventListener("change", (event) => {
//     let selectedValue = event.target.value.id;
//   });
// }

// todo: Should render only supplier's products:
function renderProductOptions() {
  let products = DB.getProducts();
  productSelect.innerHTML = "";

  if (products && products.length > 0) {
    products.forEach((product) => {
      const optionHtml = `<option value='${product.id}'>${product.name}</option>`;

      productSelect.insertAdjacentHTML("beforeend", optionHtml);
    });
  } else {
    productSelect.innerHTML = `<option value="">No products available</option>`;
  }
}
// * To avoid multiple event listeners for one button:
function renderCaller() {
  renderProductOptions();
  renderSupplierOptions();
}

createOrderBtn.addEventListener("click", renderCaller);
