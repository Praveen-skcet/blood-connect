// BloodConnect front-end demo. Data is stored only in this browser using localStorage.
const sampleDonors = [
  {name:"Arun Kumar",group:"O+",city:"Chennai",available:true},
  {name:"Meena S",group:"A+",city:"Chennai",available:true},
  {name:"Karthik R",group:"B+",city:"Coimbatore",available:false},
  {name:"Divya M",group:"O-",city:"Madurai",available:true},
  {name:"Naveen P",group:"AB+",city:"Chennai",available:true},
  {name:"Priya K",group:"B-",city:"Trichy",available:true}
];

const $ = (selector) => document.querySelector(selector);
const readStore = (key) => {
  try { return JSON.parse(localStorage.getItem(key) || "[]"); }
  catch { return []; }
};
const saveStore = (key, value) => localStorage.setItem(key, JSON.stringify(value));

function renderDonors() {
  const group = $("#filterGroup").value;
  const city = $("#filterCity").value.trim().toLowerCase();
  // registered donors are saved with "bloodGroup", sample ones use "group"
  const donors = [...sampleDonors, ...readStore("bloodconnectDonors").map(d => ({...d, group: d.group || d.bloodGroup}))];
  const filtered = donors.filter(d => (!group || d.group === group) && (!city || d.city.toLowerCase().includes(city)));
  $("#donorList").innerHTML = filtered.length ? filtered.map(d => `
    <article class="donor-card">
      <div class="donor-top"><span class="blood-badge">${escapeHTML(d.group)}</span>
      <span class="${d.available ? "available" : "unavailable"}">${d.available ? "Available" : "Not available"}</span></div>
      <h3>${escapeHTML(d.name)}</h3><p>${escapeHTML(d.city)}</p>
          </article>`).join("") : '<p class="empty-state">No sample donors match these filters.</p>';
}

function renderRequests() {
  const requests = readStore("bloodconnectRequests");
  $("#requestList").innerHTML = requests.length ? requests.slice().reverse().map(r => `
    <article class="request-item">
      <div><strong>${escapeHTML(r.bloodGroup)} blood · ${escapeHTML(String(r.units))} unit(s)</strong>
      <p>${escapeHTML(r.hospital)}, ${escapeHTML(r.city)} · ${escapeHTML(r.location)}</p></div>
      <span class="tag">${escapeHTML(r.urgency)}</span>
    </article>`).join("") : '<p class="empty-state">No requests have been added yet.</p>';
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;"
  })[char]);
}

$("#requestForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  const requests = readStore("bloodconnectRequests");
  requests.push({...data, createdAt:new Date().toISOString()});
  saveStore("bloodconnectRequests", requests);
  event.currentTarget.reset();
  $("#requestMessage").textContent = "Request saved (only in this browser).";
  renderRequests();
});

$("#donorForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  if (Number(data.age) < 18) {
    $("#donorMessage").textContent = "This demo accepts registrations for adults aged 18 or above.";
    return;
  }
  const donors = readStore("bloodconnectDonors");
  donors.push({...data, available:data.availability === "Available for contact"});
  saveStore("bloodconnectDonors", donors);
  event.currentTarget.reset();
  $("#donorMessage").textContent = "Thanks! Your profile is saved in this browser.";
  renderDonors();
});

$("#filterGroup").addEventListener("change", renderDonors);
$("#filterCity").addEventListener("input", renderDonors);
$("#menuToggle").addEventListener("click", () => {
  const nav = document.querySelector("nav");
  const open = nav.classList.toggle("open");
  $("#menuToggle").setAttribute("aria-expanded", String(open));
});
document.querySelectorAll("nav a").forEach(link => link.addEventListener("click", () => {
  document.querySelector("nav").classList.remove("open");
  $("#menuToggle").setAttribute("aria-expanded", "false");
}));
$("#year").textContent = new Date().getFullYear();
renderDonors();
renderRequests();
