import db from "./db.js";
import utils from "./utils.js";

let addSupplierbtn = document.querySelector(".add-supplier-btn");
let dialog = document.querySelector("dialog");
let submitNewSupplier = document.querySelector(".submit-new-supplier");
let closeDialogButton = document.querySelector(".btn-close");
let cancelbtn = document.querySelector(".cancel-btn");

// db.seed();

function renderSuppliers() {
  let suppliers = db.getSuppliers();
  let suppliersTable = document.querySelector("tbody");

  if (suppliers && suppliers.length > 0) {
    suppliers.forEach((supplier) => {
      const html = `
            <tr id="${supplier.id}">
                <td class="fw-bold" >
                <i class="fa-solid fa-boxes-packing mx-1" style="color: #ec5b13;"></i>
                ${supplier.name}
                </td>
                <td>${supplier.contact}</td>
                <td>${supplier.email}</td>
                <td>${supplier.phone}</td>
                <td>${supplier.address}</td>
                <td>
                <i class="fa-regular fa-pen-to-square" style="color: #94A3B8;"></i>
                <i class="fa-regular fa-trash-can" style="color: #94A3B8;"></i>
                </td>
            </tr>
        `;

      suppliersTable.insertAdjacentHTML("beforeend", html);
    });
  } else {
    suppliersTable.innerHTML = `
    <tr>
        <td colspan="6" class="text-center text-muted py-4">
            No suppliers found.
        </td>
    </tr>
`;
  }
}

window.addEventListener("load", () => {
  renderSuppliers();
});

function validateSupplierForm(name, contact, email, phone, address) {
  const errors = [];

  if (!name.trim()) {
    errors.push("Supplier name is required.");
  } else if (!/^[a-zA-Z\s]+$/.test(name)) {
    errors.push("Supplier name must only contain letters and spaces.");
  }

  if (!contact.trim()) {
    errors.push("Contact person is required.");
  } else if (!/^[a-zA-Z\s]+$/.test(contact)) {
    errors.push("Contact name must only contain letters and spaces.");
  }

  if (!email.trim()) {
    errors.push("Email is required.");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("Email address is not valid.");
  }

  if (!phone.trim()) {
    errors.push("Phone number is required.");
  } else if (!/^\d{11}$/.test(phone.replace(/\s/g, ""))) {
    errors.push(
      "Phone number must be exactly 11 digits and contain no letters.",
    );
  }

  if (!address.trim()) {
    errors.push("Address is required.");
  } else if (!/^[a-zA-Z0-9\s,.\-#]+$/.test(address)) {
    errors.push("Address contains invalid characters.");
  }

  return errors;
}

submitNewSupplier.addEventListener("click", () => {
  const name = document.querySelector("#supplier-name").value;
  const contact = document.querySelector("#contact-person").value;
  const email = document.querySelector("#supplier-email").value;
  const phone = document.querySelector("#supplier-phone").value;
  const address = document.querySelector("#supplier-address").value;

  const errors = validateSupplierForm(name, contact, email, phone, address);

  if (errors.length > 0) {
    console.log(errors);
    utils.showToast(errors[0], "error");
    return;
  }
  db.addSupplier({
    id: utils.generateNextId(db.getSuppliers(), "sup"),
    name,
    contact,
    email,
    phone,
    address,
    createdAt: utils.formatDate(Date.now())
  });
  document.querySelector("tbody").innerHTML = "";
  renderSuppliers();
  closeDialog();
});

addSupplierbtn.addEventListener("click", () => {
  dialog.showModal();
});

cancelbtn.addEventListener("click", () => {
  closeDialog();
});

closeDialogButton.addEventListener("click", () => {
  dialog.close();
});

// close and reset dialog || helper
function closeDialog() {
  dialog.close();
  document.querySelector("dialog form").reset();
}
