// Existing storefront interactions
const year = document.getElementById("year"); if (year) year.textContent = new Date().getFullYear();
const menuButton = document.getElementById("menuBtn");
const nav = document.querySelector(".main-nav");
if (menuButton && nav) {
  menuButton.onclick = () => { const open = nav.classList.toggle("mobile-open"); menuButton.setAttribute("aria-expanded", String(open)); };
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => { nav.classList.remove("mobile-open"); menuButton.setAttribute("aria-expanded", "false"); }));
}
const type = document.getElementById("customType"), size = document.getElementById("customSize"), color = document.getElementById("customColor");
const otherWrap = document.getElementById("otherGarmentWrap"), otherGarment = document.getElementById("otherGarment");
const previewTitle = document.getElementById("previewTitle"), previewDetails = document.getElementById("previewDetails"), previewSwatch = document.getElementById("previewSwatch");
function updatePreview() {
  const isOther = type.value.trim().toLowerCase() === "other";
  const garment = isOther ? (otherGarment.value.trim() || "Other garment") : (type.value || "Your custom garment");
  otherWrap.hidden = !isOther; otherGarment.required = isOther;
  const garmentSize = size.value || "size not selected", garmentColor = color.value.trim() || "color not selected";
  previewTitle.textContent = garment; previewDetails.textContent = `${garmentSize} · ${garmentColor}`;
  const safeColor = /^#[0-9a-f]{3,8}$/i.test(garmentColor) ? garmentColor : garmentColor.toLowerCase();
  previewSwatch.style.backgroundColor = safeColor; previewSwatch.title = `Selected color: ${garmentColor}`;
}
[type,size,color,otherGarment].forEach(el => el.addEventListener("input", updatePreview)); updatePreview();
document.getElementById("customizerForm").addEventListener("submit", e => {
  e.preventDefault();
  const garment = type.value.trim().toLowerCase() === "other" ? otherGarment.value.trim() : type.value.trim();
  const garmentSize = size.value, garmentColor = color.value.trim();
  const design = document.getElementById("customDesign").value.trim() || "No additional design details";
  const quantity = document.getElementById("customQuantity").value;
  const materialText = "I will provide my own cloth. Mirza Cloths does not supply cloth.";
  const file = document.getElementById("designImage").files[0];
  let message = `Hello Mirza Cloths, I would like a custom clothing quote.\nGarment: ${garment}\nSize: ${garmentSize}${garmentSize === "Custom size" ? " (please take my measurements here on WhatsApp)" : ""}\nColor: ${garmentColor}\nCloth: ${materialText}\nQuantity: ${quantity}\nDesign/details: ${design}`;
  if (file) message += `\nReference image: ${file.name} (I'll attach it in this chat)`;
  document.getElementById("customMessage").textContent = "Opening WhatsApp. If you selected a reference image, attach it in the chat before sending.";
  window.open(`https://wa.me/918976138535?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});
