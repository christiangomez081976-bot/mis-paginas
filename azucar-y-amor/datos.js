/* ====== LO QUE SE CAMBIA SEGUIDO: contacto, envíos y menú ====== */
var TIENDA = { wa: "5491128699007", tel: "11 2869-9007", mail: "mia.ayeagostino@gmail.com" };

/* Envíos: valores estimados al 31/12/2026, saliendo de Zona Oeste. */
var ZONAS = [
  { id: "oeste", nombre: "Zona Oeste", precio: 9000, lugares: ["Hurlingham", "Ituzaingó", "José C. Paz", "La Matanza", "Merlo", "Moreno", "Morón", "San Miguel", "Tres de Febrero"] },
  { id: "caba", nombre: "CABA", precio: 12000, lugares: ["CABA"] },
  { id: "cerca", nombre: "Norte y Sur, primer cordón", precio: 14000, lugares: ["Avellaneda", "Lanús", "Lomas de Zamora", "Malvinas Argentinas", "San Isidro", "San Martín", "Vicente López"] },
  { id: "lejos", nombre: "Resto del Gran Buenos Aires", precio: 18000, lugares: ["Almirante Brown", "Berazategui", "Escobar", "Esteban Echeverría", "Ezeiza", "Florencio Varela", "General Rodríguez", "Marcos Paz", "Pilar", "Presidente Perón", "Quilmes", "San Fernando", "San Vicente", "Tigre"] }
];

/* Cada producto: n = nombre, c = colores del dibujo [principal, detalle], tag = etiqueta, precio = número (si no está, dice "Precio a confirmar") */
var MENU = [
  { id: "cookies", name: "Cookies", icon: "cookie", bg: "#f3dccb", items: [
    { n: "Cookie New York", d: "La clásica.", tag: "La clásica", c: ["#c98a52", "#3b2219"] },
    { n: "Cookie Kinder", c: ["#d6a066", "#fff3e2"] },
    { n: "Cookie Ferrero Rocher", c: ["#8a5533", "#e0b04f"] },
    { n: "Cookie Lemon Pie", c: ["#ecd08a", "#fffdf4"] },
    { n: "Cookie Frutos rojos", c: ["#d79a72", "#b3203f"] },
    { n: "Cookie Oreo", c: ["#cfae88", "#1c1716"] },
    { n: "Cookie Doble chocolate", c: ["#5c3423", "#2a1510"] },
    { n: "Cookie Red velvet", c: ["#a32a34", "#fff3e6"] },
    { n: "Cookie Pistacho", c: ["#c79c62", "#8fae62"] }] },
  { id: "tortas", name: "Tortas", icon: "torta", bg: "#f4d3d0", items: [
    { n: "Torta personalizada", d: "Elegí pisos, tamaño y sabor, y mandanos tu referencia.", tag: "A tu gusto", custom: "torta", c: ["#f4c2bb", "#fff"] },
    { n: "Chocotorta", c: ["#6b4230", "#e9c9a0"] },
    { n: "Tiramisú", c: ["#e6c79b", "#5c3a28"] },
    { n: "Torta Nuez", c: ["#d9ad74", "#f7e6c8"] },
    { n: "Torta Matilda", c: ["#4a281c", "#7a4630"] },
    { n: "Torta Franui", c: ["#7c3a35", "#c22b4c"] },
    { n: "Carrot cake", c: ["#d58a4a", "#fffaf0"] }] },
  { id: "tartas", name: "Tartas y brownie", icon: "tarta", bg: "#f6e3c4", items: [
    { n: "Pastafrola", c: ["#a8323a", "#e2b26a"] },
    { n: "Tarta Cabsha", c: ["#b87436", "#4a281c"] },
    { n: "Crumble de manzana", c: ["#e0b36a", "#c98a45"] },
    { n: "Key lime pie", c: ["#d5e08f", "#fffef2"] },
    { n: "Tarta Marquise", c: ["#4a281c", "#fff6ea"] },
    { n: "Lemon pie", c: ["#f3d45c", "#fffaf0"] },
    { n: "Brownie", icon: "brownie", c: ["#5c3423", "#e9c9a0"] }] },
  { id: "cheesecakes", name: "Cheesecakes", icon: "cheese", bg: "#f7dfd9", items: [
    { n: "Cheesecake de frutos rojos", c: ["#b3203f", "#fff3dc"] },
    { n: "Cheesecake de maracuyá", c: ["#f0b429", "#fff3dc"] }] },
  { id: "petit", name: "Petit fours", icon: "petit", bg: "#ece3cf", items: [
    { n: "Pavlova", c: ["#fffaf3", "#c22b4c"] }, { n: "Brownie", c: ["#4a281c", "#e9c9a0"] },
    { n: "Key lime pie", c: ["#d5e08f", "#fffef2"] }, { n: "Lemon pie", c: ["#f3d45c", "#fffaf0"] },
    { n: "Frutilla con crema", c: ["#fff3ec", "#d8344a"] }, { n: "Kinder", c: ["#c58a55", "#fff3e2"] },
    { n: "Oreo", c: ["#f3eee8", "#1c1716"] }, { n: "Chocotorta", c: ["#6b4230", "#e9c9a0"] },
    { n: "Cheesecake", c: ["#fff0d4", "#b3203f"] }, { n: "Cabsha", c: ["#b87436", "#4a281c"] }].map(function (x) { x.sufijo = " (petit four)"; return x; }) },
  { id: "muffins", name: "Muffins y cupcakes", icon: "cupcake", bg: "#f2dcd6", items: [
    { n: "Limón", c: ["#f6e27a", "#e9c46a"] }, { n: "Marmolado", c: ["#ead0ad", "#6b4230"] },
    { n: "Vainilla", c: ["#fff1d3", "#e2b26a"] }, { n: "Chocolate", c: ["#5c3423", "#7a4630"] },
    { n: "Vainilla con dulce de leche", c: ["#c98443", "#e2b26a"] }, { n: "Chocolate con pasta de maní", c: ["#d29a56", "#5c3423"] }].map(function (x) { x.sufijo = " (muffin/cupcake)"; return x; }) },
  { id: "cupcakes", name: "Cupcakes personalizados", icon: "cupcake", bg: "#f4d3d0", items: [
    { n: "Cupcakes personalizados", d: "Contanos la idea o mandá una foto, y decinos cuántos querés.", tag: "A tu gusto", custom: "cupcakes", c: ["#f3a9b8", "#e2b26a"] }] },
  { id: "galletitas", name: "Galletitas royal icing", desc: "Galletitas decoradas con glasé.", icon: "glasa", bg: "#dfe8e4", items: [
    { n: "Galletitas personalizadas", d: "Con tu diseño en glasé. Mandá la referencia y la cantidad.", tag: "A tu gusto", custom: "galletitas", c: ["#f3a9b8", "#fff"] }] },
  { id: "budines", name: "Budines", icon: "budin", bg: "#efe2c9", items: [
    { n: "Vainilla", c: ["#e8bf78", "#fff6e2"] }, { n: "Chocolate", c: ["#5c3423", "#8a5533"] },
    { n: "Nuez", c: ["#c98f55", "#f2dcb8"] }, { n: "Frutos secos", c: ["#b97c45", "#e9c98f"] },
    { n: "Limón", c: ["#ecd05f", "#fffef4"] }, { n: "Naranja", c: ["#e79a3c", "#fff3df"] },
    { n: "Café", c: ["#8a5f43", "#e8d2b4"] }, { n: "Frutos rojos", c: ["#cf8d6c", "#b3203f"] },
    { n: "Banana con chips de chocolate", c: ["#e3b765", "#3b2219"] }, { n: "Vainilla con chips", c: ["#e8bf78", "#3b2219"] },
    { n: "Vainilla con dulce de leche", c: ["#e8bf78", "#a9642b"] }, { n: "Manzana con limón", c: ["#dcb667", "#c9d98a"] }].map(function (x) { x.sufijo = " (budín)"; return x; }) },
  { id: "boxes", name: "Boxes", desc: "Para regalar o darse un gusto.", icon: "box", bg: "#e3e6cf", items: [
    { n: "Box desayuno", d: "Una selección dulce para empezar el día.", c: ["#d9b48a", "#e3a99b"] },
    { n: "Box merienda", d: "Para compartir a la tarde.", c: ["#d9b48a", "#a9c08b"] }] }
];
