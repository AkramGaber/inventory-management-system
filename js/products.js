import DB from "./db.js";
import { generateUniqueId } from "./utils.js";
let products = [];
let suppliers = [];
let categories = [];
let currPage = 1;
const itemsPerPage = 5;
const getProductStatus = (product) => {
  if (product.quantity === 0) return "Out of Stock";
  if (product.quantity <= product.reorderLevel) return "Low Stock";
  return "In Stock";
};
const getStatusClass = (status) => {
  const map = {
    "In Stock": "istock",
    "Low Stock": "lstock",
    "Out of Stock": "ostock",
  };
  return map[status] ?? "";
};
const getSupplier = (supplierId) => {
  return suppliers.find((supplier) => supplier.id === supplierId);
};
const getSupplierId = (name) => {
  let supp = suppliers.find((supplier) => supplier.name === name);
  return supp.id;
};

const getCategory = (categoryId) => {
  return categories.find((category) => category.id === categoryId);
};
const getCategoryId = (name) => {
  let cat = categories.find((category) => category.name === name);
  return cat.id;
};
const populate = () => {
  if (DB.getProducts().length === 0) {
    DB.seed();
  }
  products = DB.getProducts();
  suppliers = DB.getSuppliers();
  categories = DB.getCategories();
  ///////////////
  document.getElementById("total-prods").textContent = products.length;
  let lowStock = 0;
  let outStock = 0;
  let totVal = 0;
  products.forEach((prod) => {
    if (getProductStatus(prod) === "Low Stock") lowStock++;
    if (getProductStatus(prod) === "Out of Stock") outStock++;
    totVal += prod.price * prod.quantity;
  });
  document.getElementById("low-stock").textContent = lowStock;
  document.getElementById("out-stock").textContent = outStock;
  document.getElementById("total-value").textContent =
    "$" + totVal.toLocaleString();
  //////////////////////
  let selectCat = document.getElementById("dialog-select-cat");
  let selectSupp = document.getElementById("dialog-select-supp");

  selectCat.innerHTML = "<option>Select Category</option>";
  selectSupp.innerHTML = "<option>Select Supplier</option>";

  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat.name;
    option.textContent = cat.name;
    selectCat.appendChild(option);
  });

  suppliers.forEach((supp) => {
    const option = document.createElement("option");
    option.value = supp.name;
    option.textContent = supp.name;
    selectSupp.appendChild(option);
  });
  ///////////////////////////
  renderProducts(products);
};
document.addEventListener("DOMContentLoaded", populate);

document.querySelector(".add-prod-dialog").addEventListener("click", (e) => {
  e.preventDefault();
  console.log(products);
  console.log("products after addition");

  let name = document.getElementById("dialog-prod-name");
  let sku = document.getElementById("dialog-sku");
  if (products.find((p) => p.sku === sku.value)) {
    alert("sku already exits please choose a unique sku");
    return;
  }
  let price = document.getElementById("dialog-price");
  let category = document.getElementById("dialog-select-cat");
  let catId = getCategoryId(category.value);
  let supplier = document.getElementById("dialog-select-supp");
  let suppId = getSupplierId(supplier.value);
  let quantity = document.getElementById("dialog-quantity");
  let reorder = document.getElementById("dialog-reorder");

  if (
    !name.value ||
    !sku.value ||
    !price.value ||
    category.value === "Select Category" ||
    supplier.value === "Select Supplier"
  ) {
    alert("Please fill all fields");
    return;
  }

  let now = new Date();

  let newProd = {
    id: generateUniqueId("prod"),
    sku: sku.value,
    name: name.value,
    categoryId: catId,
    supplierId: suppId,
    price: Number(price.value),
    quantity: Number(quantity.value),
    reorderLevel: Number(reorder.value),
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
  DB.addProduct(newProd);
  populate();
  dialog.close();
  name.value = "";
  sku.value = "";
  price.value = "";
  category.value = "Select Category";
  supplier.value = "Select Supplier";
  quantity.value = 0;
  reorder.value = 10;
  console.log(products);
});

let renderProducts = (products) => {
  let div = document.querySelector(".datarows");
  div.innerHTML = "";

  products.forEach((prod) => {
    const status = getProductStatus(prod);
    let html = `<div class="data row align-items-center text-center">
              <p class="col">${prod.sku}</p>
              <p class="col">
                <i
                  class="fa-regular fa-image"
                  style="color: rgb(228, 181, 24)"
                ></i>
                ${prod.name}
              </p>
              <p class="col">${getCategory(prod.categoryId).name}</p>
              <p class="col">${prod.quantity} units</p>
              <div class="col">
                <p class="${getStatusClass(status)} btn rounded-pill">${status}</p>
              </div>
              <p class="col"><i class="fa-solid fa-ellipsis-vertical"></i></p>
            </div>`;
    div.insertAdjacentHTML("beforeend", html);
  });
};
