import DB from "./db.js";
import utils from "./utils.js";
const { generateNextId, logAction, confirmDelete, ACTIONS } = utils;
import { injectPageContent } from "./navbar.js";

///////
let filtCat = document.querySelector(".filter-select-cat");
let filtStat = document.querySelector(".filter-select-status");
let editCat = document.getElementById("dialog-select-cat-edit");
let editSupp = document.getElementById("dialog-select-supp-edit");
//////////
let products = [];
let filteredProducts = [];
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
  filteredProducts = [...products];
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
  filtCat.innerHTML = "<option value='all'>Category: All</option>";
  editCat.innerHTML = "<option>Select Category</option>";
  editSupp.innerHTML = "<option>Select Supplier</option>";

  categories.forEach((cat) => {
    selectCat.appendChild(createOption(cat.name));
    filtCat.appendChild(createOption(cat.name));
    editCat.appendChild(createOption(cat.name));
  });

  suppliers.forEach((supp) => {
    selectSupp.appendChild(createOption(supp.name));
    editSupp.appendChild(createOption(supp.name));
  });
  ///////////////////////////
  renderProducts(products);
};
document.addEventListener("DOMContentLoaded", () => {
  const contentContainer = document.querySelector("#injected");
  if (contentContainer) {
    injectPageContent(contentContainer);
  }
  populate();
});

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

  let supplier = document.getElementById("dialog-select-supp");

  let quantity = document.getElementById("dialog-quantity");
  let reorder = document.getElementById("dialog-reorder");

  if (
    Number(reorder.value) < 0 ||
    Number(quantity.value) < 0 ||
    Number(price.value) <= 0
  ) {
    alert("please enter valid numeric value");
    return;
  }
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
  let catId = getCategoryId(category.value);
  let suppId = getSupplierId(supplier.value);
  let now = new Date();

  let newProd = {
    id: generateNextId(products, "prod"),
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
  logAction(
    ACTIONS.PRODUCT_ADDED,
    `product ${name.value} with the sku: ${sku.value} has been added`,
  );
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
  let start = (currPage - 1) * itemsPerPage;
  let end = start + itemsPerPage;
  let pageProducts = products.slice(start, end);
  let div = document.querySelector(".datarows");
  div.innerHTML = "";

  pageProducts.forEach((prod) => {
    if (!getCategory(prod.categoryId) || !getSupplier(prod.supplierId)) {
      return;
    }
    const status = getProductStatus(prod);
    let html = `<div class="data row align-items-center text-center">
              <p class="col-2" id="data-sku">${prod.sku}</p>
              <p class="col-2">
                <i
                  class="fa-regular fa-image"
                  style="color: rgb(228, 181, 24)"
                ></i>
                ${prod.name}
              </p>
              <p class="col-2">${getCategory(prod.categoryId).name}</p>
              <p class="col-2">${prod.quantity} units</p>
              <div class="col-2">
                <p class="${getStatusClass(status)} btn rounded-pill">${status}</p>
              </div>
              <div class="col-2">
              <button title="Edit" id="edit"><i class="fa-regular fa-pen-to-square" style="color:#94A3B8"></i></butoon>
              <button title="Delete" id="delete"><i class="fa-regular fa-trash-can" style="color:#94A3B8"></i></butoon>
              </div>
            </div>`;
    div.insertAdjacentHTML("beforeend", html);
  });

  renderPagination(products);
};
///////////////////////
const searchBox = document.querySelector(".search-input");
searchBox.addEventListener("input", (e) => {
  let arr = products;
  if (filtCat.value && filtCat.value !== "all") {
    arr = filteredProducts;
  }
  filteredProducts = arr.filter((prod) => {
    if (
      prod.sku.toLowerCase().includes(searchBox.value.toLowerCase()) ||
      prod.name.toLowerCase().includes(searchBox.value.toLowerCase()) ||
      getCategory(prod.categoryId).name.includes(searchBox.value.toLowerCase())
    ) {
      return prod;
    }
  });
  renderProducts(filteredProducts);
});
////////////////////////
filtCat.addEventListener("change", (e) => {
  if (e.target.value === "all") {
    renderProducts(products);
    return;
  }
  // console.log(e.target.value);

  filteredProducts = products.filter((prod) => {
    return getCategory(prod.categoryId).name === e.target.value;
  });
  renderProducts(filteredProducts);
});
//////////////////////
filtStat.addEventListener("change", (e) => {
  if (e.target.value === "all") {
    renderProducts(products);
    return;
  }
  filteredProducts = products.filter((prod) => {
    return getProductStatus(prod) === e.target.value;
  });
  renderProducts(filteredProducts);
});
//////////////////////////////////
const renderPagination = (products) => {
  let totalPages = Math.ceil(products.length / itemsPerPage);
  let start = (currPage - 1) * itemsPerPage + 1;
  let end = Math.min(currPage * itemsPerPage, products.length);

  document.getElementById("pagination-results").textContent =
    `Showing ${start}-${end} of ${products.length} results`;

  if (currPage === 1) {
    document.getElementById("previous-btn").disabled = true;
  } else document.getElementById("previous-btn").disabled = false;

  if (currPage === totalPages) {
    document.getElementById("next-btn").disabled = true;
  } else document.getElementById("next-btn").disabled = false;
};
document.getElementById("previous-btn").addEventListener("click", () => {
  if (currPage > 1) {
    currPage--;
    renderProducts(filteredProducts);
  }
});

document.getElementById("next-btn").addEventListener("click", () => {
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  if (currPage < totalPages) {
    currPage++;
    renderProducts(filteredProducts);
  }
});
document.querySelector("body").addEventListener("click", (e) => {
  if (!e.target.closest(".row")) return;
  console.log(e.target.id);
  console.log(e.target.closest(".row").querySelector("#data-sku"));

  if (e.target.id === "edit") {
    let sku = e.target.closest(".row").querySelector("#data-sku");
    let product = products.find((prod) => prod.sku === sku.textContent);
    console.log(product);
    document.getElementById("editDialog").dataset.editId = product.id;

    document.getElementById("editDialog").showModal();
    document.getElementById("dialog-edit-name").value = product.name;
    document.getElementById("dialog-edit-sku").value = product.sku;
    document.getElementById("dialog-edit-price").value = product.price;

    editCat.value = getCategory(product.categoryId).name;
    editSupp.value = getSupplier(product.supplierId).name;
    document.getElementById("dialog-quantity-edit").value = product.quantity;
    document.getElementById("dialog-reorder-edit").value = product.reorderLevel;
  }
  if (e.target.id === "delete") {
    let sku = e.target.closest(".row").querySelector("#data-sku");
    let id = products.find((prod) => prod.sku === sku.textContent).id;
    if (confirmDelete(id)) {
      DB.deleteProduct(id);
      populate();
      logAction(ACTIONS.PRODUCT_DELETED, `product ${id} has been deleted`);
    }
  }
});
document.querySelector(".edit-dialog").addEventListener("click", (e) => {
  let id = document.getElementById("editDialog").dataset.editId;

  let name = document.getElementById("dialog-edit-name").value;
  let sku = document.getElementById("dialog-edit-sku").value;
  let price = document.getElementById("dialog-edit-price").value;
  let quantity = document.getElementById("dialog-quantity-edit").value;
  let reorder = document.getElementById("dialog-reorder-edit").value;
  let isSku = products.find((el) => el.sku === sku && el.id !== id);

  if (isSku) {
    alert("sku must be unique");
    return;
  }
  if (Number(reorder) < 0 || Number(quantity) < 0 || Number(price) <= 0) {
    alert("please enter valid numeric value");
    return;
  }
  if (
    !name ||
    !sku ||
    !price ||
    editCat.value === "Select Category" ||
    editSupp.value === "Select Supplier"
  ) {
    alert("Please fill all fields");
    return;
  }

  DB.updateProduct(id, {
    name,
    sku,
    price: Number(price),
    quantity: Number(quantity),
    reorderLevel: Number(reorder),
    categoryId: getCategoryId(editCat.value),
    supplierId: getSupplierId(editSupp.value),
  });
  currPage = 1;
  populate();
  editDialog.close();
  logAction(ACTIONS.PRODUCT_UPDATED, `product ${id} has been updated`);
});

const createOption = (value) => {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = value;
  return option;
};
