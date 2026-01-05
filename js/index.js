var contacts = JSON.parse(localStorage.getItem("contacts")) || [];
var currentIndex = null;

var fullName = document.getElementById("fullName");
var phoneNumber = document.getElementById("phoneNumber");
var emailAddress = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var isFavorite = document.getElementById("isFavorite");
var isEmergency = document.getElementById("isEmergency");

var rowData = document.getElementById("rowData");
var favoritesList = document.getElementById("favoritesList");
var emergencyList = document.getElementById("emergencyList");

var totalContacts = document.getElementById("totalContacts");
var favoritesCount = document.getElementById("favoritesCount");
var emergencyCount = document.getElementById("emergencyCount");
var contactsCount = document.getElementById("contactsCount");

var saveBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");

function saveToLocalStorage() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}

function AddContact() {
  if (!validateForm()) return;

  var contact = {
    name: fullName.value.trim(),
    phone: phoneNumber.value.trim(),
    email: emailAddress.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: notesInput.value.trim(),
    favorite: isFavorite.checked,
    emergency: isEmergency.checked
  };

  contacts.push(contact);
  saveToLocalStorage();
  renderAll();

  Swal.fire("Added!", "Contact added successfully", "success");

  resetForm();
  bootstrap.Modal.getInstance(
    document.getElementById("addContactModal")
  ).hide();
}

function updateItem() {
  if (!validateForm()) return;

  contacts[currentIndex] = {
    name: fullName.value.trim(),
    phone: phoneNumber.value.trim(),
    email: emailAddress.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: notesInput.value.trim(),
    favorite: isFavorite.checked,
    emergency: isEmergency.checked
  };

  saveToLocalStorage();
  renderAll();

  Swal.fire("Updated!", "Contact updated successfully", "success");

  resetForm();
  bootstrap.Modal.getInstance(
    document.getElementById("addContactModal")
  ).hide();
}

function deleteContact(index) {
  Swal.fire({
    title: "Are you sure?",
    text: "This contact will be deleted",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Delete"
  }).then(function (result) {
    if (result.isConfirmed) {
      contacts.splice(index, 1);
      saveToLocalStorage();
      renderAll();
      Swal.fire("Deleted!", "Contact removed", "success");
    }
  });
}

function editContact(index) {
  currentIndex = index;
  var c = contacts[index];

  fullName.value = c.name;
  phoneNumber.value = c.phone;
  emailAddress.value = c.email;
  addressInput.value = c.address;
  groupInput.value = c.group;
  notesInput.value = c.notes;
  isFavorite.checked = c.favorite;
  isEmergency.checked = c.emergency;

  saveBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");

  new bootstrap.Modal(
    document.getElementById("addContactModal")
  ).show();
}

function renderAll(list) {
  list = list || contacts;

  rowData.innerHTML = "";
  favoritesList.innerHTML = "";
  emergencyList.innerHTML = "";

  for (var i = 0; i < list.length; i++) {
    (function(index){
      var c = list[index];
      var initials = c.name
        .split(" ")
        .map(function (n) { return n[0]; })
        .join("")
        .toUpperCase();

      rowData.innerHTML += `
        <div class="col-md-6">
          <div class="contact-card">
            <div class="contact-header">
              <div class="contact-avatar ${c.favorite ? "favorite" : ""} ${c.emergency ? "emergency" : ""} bg-primary">
                ${initials}
              </div>
              <div class="contact-info">
                <h4>${c.name}</h4>
              </div>
            </div>

            <div class="contact-details">
              <div class="contact-detail phone">
                <i class="fas fa-phone"></i>
                <span>${c.phone}</span>
              </div>
              ${c.email ? `<div class="contact-detail email">
                <i class="fas fa-envelope"></i>
                <span>${c.email}</span>
              </div>` : ""}
              ${c.address ? `<div class="contact-detail address">
                <i class="fas fa-map-marker-alt"></i>
                <span>${c.address}</span>
              </div>` : ""}
            </div>

            <div class="contact-actions">
              <a href="tel:${c.phone}" class="contact-action call">
                <i class="fas fa-phone"></i>
              </a>
              ${c.email ? `<a href="mailto:${c.email}" class="contact-action email">
                <i class="fas fa-envelope"></i>
              </a>` : ""}
              <button class="contact-action" onclick="editContact(${index})">
                <i class="fas fa-edit"></i>
              </button>
              <button class="contact-action delete" onclick="deleteContact(${index})">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      `;

      if (c.favorite) favoritesList.innerHTML += sidebarCard(c);
      if (c.emergency) emergencyList.innerHTML += sidebarCard(c);

    })(i);
  }

  updateCounters();
}

function sidebarCard(c) {
  var initials = c.name
    .split(" ")
    .map(function (n) { return n[0]; })
    .join("")
    .toUpperCase();

  return `
    <div class="sidebar-contact-card">
      <div class="sidebar-contact-avatar bg-primary">${initials}</div>
      <div class="sidebar-contact-info">
        <h5>${c.name}</h5>
        <p>${c.phone}</p>
      </div>
      <a href="tel:${c.phone}" class="sidebar-call-btn">
        <i class="fas fa-phone"></i>
      </a>
      ${c.email ? `<a href="mailto:${c.email}" class="sidebar-email-btn">
        <i class="fas fa-envelope"></i>
      </a>` : ""}
    </div>
  `;
}

function search() {
  var value = document.getElementById("searchInput").value.toLowerCase();
  var filtered = contacts.filter(function (c) {
    return (
      c.name.toLowerCase().includes(value) ||
      c.phone.includes(value) ||
      (c.email && c.email.toLowerCase().includes(value))
    );
  });
  renderAll(filtered);
}

function updateCounters() {
  totalContacts.innerText = contacts.length;
  contactsCount.innerText = contacts.length;
  favoritesCount.innerText = contacts.filter(function(c){ return c.favorite; }).length;
  emergencyCount.innerText = contacts.filter(function(c){ return c.emergency; }).length;
}

function validateForm() {
  var phoneRegex = /^01[0-2,5][0-9]{8}$/;
  if (!fullName.value.trim() || !phoneNumber.value.trim()) {
    Swal.fire("Error", "Name & Phone are required", "error");
    return false;
  }
  if (!phoneRegex.test(phoneNumber.value)) {
    Swal.fire("Error", "Invalid phone number", "error");
    return false;
  }
  return true;
}

function resetForm() {
  document.getElementById("contactForm").reset();
  saveBtn.classList.remove("d-none");
  updateBtn.classList.add("d-none");
  currentIndex = null;
}

renderAll();
