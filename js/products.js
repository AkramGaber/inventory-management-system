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

const getCategory = (categoryId) => {
  return categories.find((category) => category.id === categoryId);
};
const populate = () => {};
