// 1) Redirige direcciones antiguas y www al dominio propio, conservando ruta y busqueda.
// 2) Versión en inglés: /en/… sirve la misma página en castellano, con cabecera en inglés y /en.js traduciendo los textos.
const WEB = "https://unbuenprecio.com";
// datos/ no está en git (cambia entero cada día): _normas/publica.sh lo sube directo a Cloudflare y aquí se sirve en /datos/.
const DATOS = "https://datos.unbuenprecio.pages.dev";
const leeDato = (ruta, opciones) => fetch(DATOS + ruta, opciones);
async function servirDato(request, url) {
  const h = new Headers(), si = request.headers.get("if-none-match");
  if (si) h.set("if-none-match", si);
  const origen = await leeDato(url.pathname + url.search, { method: request.method, headers: h });
  const res = new Response(origen.body, origen);
  res.headers.delete("x-robots-tag");
  return res;
}
const PAGINAS = {
  "/": ["Price comparison, deals and discount codes | UnBuenPrecio", "Deals from affiliate shops with real previous prices, plus current discount codes: sneakers, perfumes, jewellery, electronics and home."],
  "/cupones": ["Discount codes and coupons | UnBuenPrecio", "Current discount codes and offers from the shops we work with, with their expiry date. Expired ones hide themselves."],
  "/sobre-nosotros": ["About us | UnBuenPrecio", "UnBuenPrecio shows deals from affiliate shops with real previous prices. How it works and how it is funded.",
    `<h1>About us</h1><p>UnBuenPrecio gathers deals from affiliate shops, with their current price and, when the shop publishes it, the previous price.</p>
<h2>What we do</h2><p>We don't sell anything or keep prices of our own. Every item comes from the shop's catalogue, with the date it was updated; the final price and availability are the ones on the shop's website.</p>
<h2>How it is funded</h2><p>The shops we show are affiliates: if you buy after clicking a link marked “affiliate”, we earn a commission at no extra cost to you. That doesn't change the price you pay or the order in which we show products.</p>
<h2>What we don't do</h2><p>We don't make up prices, discounts or customer reviews.</p><p><a href="/en/">Back to the deals</a></p><h2 id="contacto">Contact</h2><p>We will publish a contact email here very soon.</p>`],
  "/privacidad": ["Privacy | UnBuenPrecio", "UnBuenPrecio has no accounts and doesn't ask you for personal data.",
    `<h1>Privacy</h1><p>UnBuenPrecio has no accounts and doesn't ask you for personal data.</p><h2>Deal alerts</h2><p>If you create an alert, the category, keyword, maximum price and the list of deals you have already seen are saved in your browser (local storage). Unless you turn on notifications, they never leave your device. We don't send emails. You can delete them from the alerts section itself or by clearing your browser data.</p><h2>Browser notifications</h2><p>Only if you press “Notify me” and give permission, we store in our own service hosted on Cloudflare the technical address your browser creates to receive notifications, your alert preferences (category, keyword and maximum price) and the dates you signed up and were last notified. We don't store your name, email or IP address (it is held in memory for a few minutes to stop abuse). They are used only to notify you, at most once a day, when matching deals arrive. The notification reaches you through your browser's notification service (Google, Mozilla, Apple or Microsoft).</p><p>To delete everything, press “Stop notifications” or delete your alerts. Addresses that stop working are deleted automatically. If you have any questions, <a href="/en/sobre-nosotros#contacto">write to us</a>.</p><h2>Analytics</h2><p>We measure visits with Cloudflare Web Analytics, which doesn't use cookies or identify you individually. We also use our own cookie-free counter to measure how long each page is used, which links are clicked and from which country; only totals are stored.</p><h2>Images</h2><p>Product photos are loaded from the servers of the affiliate networks and the shops.</p><h2>Affiliate links</h2><p>The links carry an identifier that lets the shop pay us a commission at no extra cost to you.</p><p><small>This is a translation; if there is any difference, the Spanish version prevails.</small></p><p><a href="/en/">Back to the deals</a></p>`],
  "/aviso-legal": ["Legal notice | UnBuenPrecio", "Terms of use of UnBuenPrecio: what the website is, prices, affiliate links and liability.",
    `<h1>Legal notice</h1><h2>What this website is</h2><p>UnBuenPrecio (unbuenprecio.com) gathers products, prices and offers from shops it works with as an affiliate. It doesn't sell products or take payments.</p><h2>Prices and availability</h2><p>They come from each shop's catalogues and announcements, with the date of the last update. They may change or sell out; what counts is what the shop's website shows when you buy.</p><h2>Purchases</h2><p>Every purchase is made with the shop, which is responsible for the product, delivery, returns and warranty.</p><h2>Affiliate links</h2><p>If you buy after clicking a link on this website, we may earn a commission at no extra cost to you.</p><p>As an Amazon Associate I earn from qualifying purchases.</p><h2>Brands and images</h2><p>Product brands, names and images belong to their owners and are shown to identify the shops' offers.</p><p><small>This is a translation; if there is any difference, the Spanish version prevails.</small></p>`],
  "/cookies": ["Cookie policy | UnBuenPrecio", "UnBuenPrecio sets no cookies of its own. What happens when you visit a shop from a link.",
    `<h1>Cookie policy</h1><h2>Our website</h2><p>UnBuenPrecio doesn't set its own or advertising cookies. We measure visits with Cloudflare Web Analytics, which doesn't use cookies or identify you.</p><h2>Images and links</h2><p>Product photos are loaded from the servers of the affiliate networks and the shops, which receive the usual technical data of any web request.</p><h2>When you enter a shop</h2><p>When you click a link, the affiliate network and the shop may set their own cookies to attribute the purchase, according to their policies.</p>`],
};
// Páginas por categoría: la portada ya filtrada, con su título y su texto. Los precios son siempre los de los catálogos del día.
const CATEGORIAS = {
  "/categorias": {es:["Todas las categorías de ofertas | UnBuenPrecio", "Directorio de categorías y subcategorías con productos de tiendas afiliadas.", "Todas las categorías"], en:["All deal categories | UnBuenPrecio", "Directory of categories and subcategories with products from affiliate shops.", "All categories"]},
  "/ofertas": {es:["Chollos y ofertas de hoy con bajadas de precio | UnBuenPrecio", "Chollos y ofertas de hoy: los mayores descuentos, las bajadas de precio y las ofertas con cupón de nuestras tiendas.", "Ofertas de hoy"], en:["Today's deals and price drops | UnBuenPrecio", "The biggest discounts, price drops and deals with coupon from our shops.", "Today's deals"]},
  "/comparar": {es:["Comparador de precios: dónde comprar más barato | UnBuenPrecio", "Compara precios del mismo producto (mismo código EAN) en varias tiendas y mira dónde comprarlo más barato.", "Comparador de precios"], en:["Price comparison: same product across shops | UnBuenPrecio", "Products with the same EAN code in several shops and where they cost less.", "Price comparison"]},
  "/tiendas": {es:["Tiendas con ofertas y cupones | UnBuenPrecio", "Todas las tiendas afiliadas cuyos productos y cupones reunimos en UnBuenPrecio, con sus ofertas al día.", "Tiendas"], en:["Shops with deals and coupons | UnBuenPrecio", "All the affiliate shops whose products and coupons UnBuenPrecio gathers, with their up-to-date deals.", "Shops"]},
  "/guardados": {noindex:true, es:["Guardados y alertas | UnBuenPrecio", "Tus productos guardados y tus alertas, solo en este navegador.", "Guardados y alertas"], en:["Saved and alerts | UnBuenPrecio", "Your saved products and alerts, only in this browser.", "Saved and alerts"]},
  "/ofertas-otros": {noindex:true, cat:"Otros", es:["Otras ofertas de las tiendas | UnBuenPrecio", "Productos que no encajan en el resto de categorías.", "Otras ofertas"], en:["Other deals from the shops | UnBuenPrecio", "Products that don't fit the other categories.", "Other deals"]},
  "/rebajas-enero": {reb:true, es:["Rebajas de enero {año}: ofertas con descuento real | UnBuenPrecio", "Solo productos en los que la tienda publica el precio anterior, con su foto y ordenados por descuento. Zapatillas, ropa, joyería, hogar y más.", "Rebajas de <span>enero</span>"], en:["January sales: real shop discounts | UnBuenPrecio", "Only products where the shop publishes the previous price, with a photo and sorted by discount. Sneakers, clothing, jewellery, home and more.", "January <span>sales</span>"]},
  "/ofertas-zapatillas": {cat:"Zapatillas", es:["Zapatillas baratas y en oferta: hombre, mujer y niño | UnBuenPrecio", "Zapatillas baratas de running, calle, pista y fútbol para hombre, mujer y niño, con comparación de precios entre tiendas y el descuento que publica cada una.", "Zapatillas <span>baratas y en oferta</span>"], en:["Sneaker deals for men, women and kids | UnBuenPrecio", "Running, street, indoor and football shoes for men, women and kids, sorted by the discount each shop publishes.", "<span>Sneaker</span> deals"]},
  "/ofertas-ropa-deportiva": {cat:"Ropa deportiva", es:["Ropa deportiva barata y en oferta | UnBuenPrecio", "Ropa deportiva barata: camisetas, sudaderas, chándales y pantalones para adulto y niño, con comparación de precios entre tiendas y el descuento de cada una.", "Ropa deportiva <span>barata</span>"], en:["Sportswear deals | UnBuenPrecio", "Sports shirts, sweatshirts, tracksuits and shorts for adults and kids, sorted by the discount each shop publishes.", "<span>Sportswear</span> deals"]},
  "/ofertas-moda-urbana": {cat:"Moda urbana", es:["Ropa y calzado de calle en oferta: moda urbana | UnBuenPrecio", "Ropa de calle barata: vaqueros, camisetas, chaquetas y calzado para hombre, mujer y niños, ordenados por el descuento de cada tienda.", "Ropa de calle <span>en oferta</span>"], en:["Streetwear deals: clothing and shoes | UnBuenPrecio", "Jeans, T-shirts, jackets and everyday shoes for men, women and kids, sorted by the discount each shop publishes.", "<span>Streetwear</span> deals"]},
  "/ofertas-running": {cat:"Running", es:["Zapatillas de running baratas y ropa para correr | UnBuenPrecio", "Ofertas de running: zapatillas de correr baratas y ropa para asfalto o montaña, ordenadas por el descuento que publica cada tienda.", "Ofertas de <span>running</span>"], en:["Running deals: shoes and clothing | UnBuenPrecio", "Road and trail running shoes and clothing, sorted by the discount each shop publishes.", "<span>Running</span> deals"]},
  "/ofertas-joyeria": {cat:"Joyería", es:["Joyas baratas: anillos, pendientes y collares en oferta | UnBuenPrecio", "Joyas baratas y en oferta: anillos, pendientes, collares y pulseras de plata, acero y otros materiales, con el descuento de cada tienda.", "Joyas <span>baratas y en oferta</span>"], en:["Jewellery deals: rings, earrings and necklaces | UnBuenPrecio", "Rings, earrings, necklaces and bracelets in silver, steel and other materials, sorted by the discount each shop publishes.", "<span>Jewellery</span> deals"]},
  "/ofertas-perfumes": {cat:"Perfumes", es:["Perfumes baratos de hombre y mujer en oferta | UnBuenPrecio", "Perfumes y colonias baratos de hombre y mujer, de marcas conocidas y de autor, con comparación de precios entre tiendas.", "Perfumes <span>baratos</span>"], en:["Perfume and cologne deals | UnBuenPrecio", "Perfumes and colognes for men and women, designer and niche, sorted by the discount each shop publishes.", "<span>Perfume</span> deals"]},
  "/ofertas-belleza-y-hogar": {cat:"Belleza y hogar", es:["Cosmética barata: ofertas en higiene y cuidado personal | UnBuenPrecio", "Cosmética barata, cuidado de la piel y del cabello, higiene y artículos para casa, ordenados por el descuento que publica cada tienda.", "Cosmética <span>en oferta</span>"], en:["Beauty, hygiene and personal care deals | UnBuenPrecio", "Cosmetics, skin and hair care, hygiene and household items, sorted by the discount each shop publishes.", "<span>Beauty and home</span> deals"]},
  "/ofertas-salud": {cat:"Salud", es:["Tiras reactivas y glucómetros baratos en oferta | UnBuenPrecio", "Comprar tiras reactivas y glucómetros más baratos y otros productos de salud, ordenados por el descuento que publica cada tienda.", "Ofertas en <span>salud</span>"], en:["Glucose meter and test strip deals | UnBuenPrecio", "Glucose meters, test strips and other health products, sorted by the discount each shop publishes.", "<span>Health</span> deals"]},
  "/ofertas-movilidad-electrica": {cat:"Movilidad eléctrica", es:["Patinetes eléctricos baratos y motos eléctricas en oferta | UnBuenPrecio", "Patinetes eléctricos baratos, motos eléctricas y recambios, ordenados por el descuento que publica cada tienda.", "Patinetes eléctricos <span>y movilidad en oferta</span>"], en:["Electric scooter and motorbike deals | UnBuenPrecio", "Electric scooters, motorbikes and spare parts, sorted by the discount each shop publishes.", "<span>Electric mobility</span> deals"]},
  "/ofertas-electronica": {cat:"Electrónica", es:["Electrónica barata: informática, drones e iluminación | UnBuenPrecio", "Ofertas de electrónica: ordenadores, monitores, redes, proyectores, drones, energía e iluminación baratos, con el descuento de cada tienda.", "Electrónica <span>en oferta</span>"], en:["Electronics deals: computers, drones and lighting | UnBuenPrecio", "Computers, monitors, networking, projectors, drones, power and lighting, sorted by the discount each shop publishes.", "<span>Electronics</span> deals"]},
  "/ofertas-gaming": {cat:"Gaming", es:["Ofertas gaming: monitores, teclados y sillas baratas | UnBuenPrecio", "Ofertas gaming: monitores, teclados, ratones, alfombrillas y sillas para jugar a buen precio, ordenados por el descuento de cada tienda.", "Ofertas <span>gaming</span>"], en:["Gaming deals: monitors, keyboards, mice and chairs | UnBuenPrecio", "Gaming monitors, keyboards, mice, mats and chairs, sorted by the discount each shop publishes.", "<span>Gaming</span> deals"]},
  "/ofertas-electrodomesticos": {cat:"Electrodomésticos", es:["Electrodomésticos baratos y menaje de cocina en oferta | UnBuenPrecio", "Electrodomésticos baratos, aspiradoras, sartenes y menaje de cocina, ordenados por el descuento que publica cada tienda.", "Electrodomésticos <span>en oferta</span>"], en:["Appliance and kitchenware deals | UnBuenPrecio", "Small appliances, vacuum cleaners, pans and kitchenware, sorted by the discount each shop publishes.", "<span>Appliance</span> deals"]},
  "/ofertas-muebles-y-hogar": {cat:"Muebles y hogar", es:["Muebles baratos y ropa de cama en oferta | UnBuenPrecio", "Muebles baratos: sillas, mesas, taburetes y ropa de cama en oferta, ordenados por el descuento que publica cada tienda.", "Muebles <span>baratos</span>"], en:["Furniture and bedding deals | UnBuenPrecio", "Chairs, tables, stools and bedding, sorted by the discount each shop publishes.", "<span>Furniture and home</span> deals"]},
  "/ofertas-juguetes-y-bebe": {cat:"Juguetes y bebé", es:["Juguetes baratos y artículos de bebé en oferta | UnBuenPrecio", "Juguetes baratos, construcciones, peluches y artículos de bebé en oferta, ordenados por el descuento que publica cada tienda.", "Ofertas en <span>juguetes y bebé</span>"], en:["Toy and baby product deals | UnBuenPrecio", "Toys, building sets, soft toys and baby products, sorted by the discount each shop publishes.", "<span>Toy and baby</span> deals"]},
  "/ofertas-mascotas": {cat:"Mascotas", es:["Comida y accesorios para perros y gatos en oferta | UnBuenPrecio", "Comida para perros y gatos barata, accesorios y cuidado para tus mascotas, ordenados por el descuento que publica cada tienda.", "Ofertas para <span>mascotas</span>"], en:["Deals for dogs, cats and other pets | UnBuenPrecio", "Food, accessories and care for dogs, cats and other pets, sorted by the discount each shop publishes.", "<span>Pet</span> deals"]},
  "/ofertas-gourmet": {cat:"Gourmet", es:["Ofertas gourmet: comprar té, fruta y verdura online | UnBuenPrecio", "Comprar té, fruta, verdura y otros productos de alimentación online, ordenados por el descuento que publica cada tienda.", "Ofertas <span>gourmet</span>"], en:["Gourmet deals: tea, fruit and vegetables | UnBuenPrecio", "Teas, fruit, vegetables and other food, sorted by the discount each shop publishes.", "<span>Gourmet</span> deals"]},
  "/ofertas-neumaticos": {cat:"Neumáticos", es:["Neumáticos baratos: verano, invierno y todo el año | UnBuenPrecio", "Neumáticos de coche baratos, de marcas conocidas y medidas habituales, compara precios del mismo neumático entre tiendas. La ecotasa se suma aparte.", "Neumáticos <span>baratos</span>"], en:["Car tyre deals: summer, winter and all-season | UnBuenPrecio", "Car tyres from well-known brands in common sizes, at the shop price. The recycling fee is added separately.", "<span>Tyre</span> deals"]}
};
const existe = (ruta) => Object.prototype.hasOwnProperty.call(PAGINAS, ruta) || Object.prototype.hasOwnProperty.call(CATEGORIAS, ruta);
const en = (ruta) => "/en" + ruta;
const BOTON = "margin-left:8px;order:9;align-self:center;border:1px solid currentColor;border-radius:99px;padding:2px 10px;font-size:.76rem;font-weight:700;line-height:1.5;text-decoration:none;color:#0066cc";

// Añade a la página el botón de idioma y los enlaces hreflang.
function idioma(res, ruta, ingles) {
  const boton = `<a href="${ingles ? ruta : en(ruta)}" hreflang="${ingles ? "es" : "en"}" lang="${ingles ? "es" : "en"}" data-idioma title="${ingles ? "Ver en castellano" : "View in English"}" style="${BOTON}">${ingles ? "ES" : "EN"}</a>`;
  let puesto = false;
  const pon = { element(e) { if (!puesto) { puesto = true; e.append(boton, { html: true }); } } };
  return new HTMLRewriter()
    .on("head", { element(e) { e.append(`<link rel="alternate" hreflang="es" href="${WEB + ruta}"><link rel="alternate" hreflang="en" href="${WEB + en(ruta)}"><link rel="alternate" hreflang="x-default" href="${WEB + ruta}">`, { html: true }); } })
    .on(".top .acc", pon)
    .transform(res);
}

// Guía al pie de cada página en castellano: qué mirar antes de comprar y accesos a las búsquedas habituales.
// Las marcas están comprobadas en el catálogo; las subcategorías salen del resumen del día.
const GUIAS = {
  "/": {h:"Cómo comprar más barato", t:["Antes de comprar, compara el precio del mismo producto en varias tiendas, mira cuánto ha costado los últimos días y comprueba si hay un código de descuento vigente.", "El envío puede cambiar cuál sale más barato: en cada ficha se indica cuando la tienda lo publica."],
    e:[["Comparador de precios","/comparar"],["Chollos y ofertas de hoy","/ofertas"],["Cupones y códigos descuento","/cupones"],["Comparar precios de neumáticos","/ofertas-neumaticos?comp=1"],["Comparar precios de zapatillas","/ofertas-zapatillas?comp=1"],["Comparar precios de perfumes","/ofertas-perfumes?comp=1"]]},
  "/comparar": {h:"¿Dónde comprar más barato?", t:["Aquí solo se comparan productos idénticos: mismo código EAN y misma talla o versión. Así la diferencia de precio es real y no entre modelos parecidos.", "No todos los productos se venden en varias tiendas; en las categorías de abajo sí hay comparación."],
    e:[["Comparar precios de zapatillas","/ofertas-zapatillas?comp=1"],["Comparar precios de ropa deportiva","/ofertas-ropa-deportiva?comp=1"],["Comparar precios de neumáticos","/ofertas-neumaticos?comp=1"],["Comparar precios de perfumes","/ofertas-perfumes?comp=1"],["Comparar precios de belleza e higiene","/ofertas-belleza-y-hogar?comp=1"]]},
  "/ofertas": {h:"Cómo saber si un chollo lo es", t:["Solo señalamos el descuento que publica la tienda y, cuando hemos visto el producto más caro antes, la bajada real.", "Compara antes en otras tiendas y mira las condiciones del cupón."], e:[["Comparador de precios","/comparar"],["Cupones descuento","/cupones"],["Categorías","/categorias"]]},
  "/rebajas-enero": {h:"¿Cuándo empiezan las rebajas de enero {año}?", t:["En España cada comercio elige sus fechas. Por tradición arrancan el 7 de enero, después de Reyes, y muchas tiendas online las adelantan.", "Para no pagar de más, guarda ahora lo que te interese: así verás si de verdad baja.", "En España, el «precio anterior» de una rebaja debe ser el más bajo que la tienda aplicó en los 30 días previos.", "En las compras por internet tienes, con carácter general, 14 días naturales para desistir; hay excepciones, y los gastos de devolución dependen de la tienda."], e:[["Zapatillas en rebajas","/ofertas-zapatillas?dto=1"],["Ropa deportiva en rebajas","/ofertas-ropa-deportiva?dto=1"],["Joyas en rebajas","/ofertas-joyeria?dto=1"],["Ropa de calle en rebajas","/ofertas-moda-urbana?dto=1"],["Guardados y alertas","/guardados"]]},
  "/ofertas-zapatillas": {h:"Zapatillas por tipo, marca y modelo", t:["El precio cambia de una talla a otra. Elige la tuya en la ficha y compara las tiendas que la tienen.", "En botas de fútbol, elige la suela según el campo: FG para césped natural, AG para artificial, TF (multitaco) para tierra o césped duro e IC para sala.", "Si dudas de la talla, mide el pie en centímetros al final del día y compáralo con la guía de la marca."], m:["Adidas","Nike","Puma","ASICS","Reebok","Converse","Mizuno","GEOX"], q:["Adidas Samba","Adidas Campus","Chuck Taylor","Nike Mercurial","Adidas Predator","Nike Pegasus"], r:["/ofertas-ropa-deportiva","/ofertas-running"]},
  "/ofertas-ropa-deportiva": {h:"Ropa deportiva por prenda y marca", t:["Para equipaciones y ropa de entreno, comprueba la talla en la guía de la tienda antes de comprar: cada marca talla distinto.", "En tallas infantiles, guíate por la altura en centímetros más que por la edad.", "El porcentaje de descuento sale del precio anterior que publica cada tienda: compara también el precio final."], m:["Adidas","Nike","Puma","Joma","Hummel","Kappa","Mizuno"], r:["/ofertas-zapatillas","/ofertas-moda-urbana"]},
  "/ofertas-moda-urbana": {h:"Ropa de calle por prenda y marca", t:["Filtra por precio máximo o por descuento para ver antes las prendas de marca más rebajadas."], m:["Desigual","Pepe Jeans","BOSS","Superdry","Helly Hansen","Polo Ralph Lauren"], r:["/ofertas-zapatillas","/ofertas-ropa-deportiva","/ofertas-joyeria"]},
  "/ofertas-running": {h:"Todo para correr", t:["En zapatillas encontrarás también el filtro de running y trail, con más modelos."], e:[["Zapatillas de running y trail","/ofertas-zapatillas?sub=running-y-trail"],["Ropa deportiva","/ofertas-ropa-deportiva"]]},
  "/ofertas-joyeria": {h:"Joyas por tipo", t:["Mira el material en la descripción (plata, acero, baño de oro): explica buena parte de la diferencia de precio."], r:["/ofertas-perfumes","/ofertas-moda-urbana"]},
  "/ofertas-perfumes": {h:"Perfumes baratos por marca y tipo", t:["Fíjate en los mililitros y en si es eau de toilette, eau de parfum o estuche: dos precios solo son comparables si es la misma versión.", "De más a menos concentración: parfum o extrait, eau de parfum, eau de toilette y eau de cologne.", "Para comparar formatos, divide el precio entre los mililitros. Si es un tester, mira en la descripción si trae caja y tapón."], m:["RABANNE","Carolina Herrera","Calvin Klein","Jean Paul Gaultier","Dolce & Gabbana","Versace","Givenchy","Guerlain"], q:["Sauvage","Good Girl","Invictus"], r:["/ofertas-belleza-y-hogar","/ofertas-joyeria"]},
  "/ofertas-belleza-y-hogar": {h:"Cosmética por zona y marca", t:["Compara el precio con el tamaño del envase: un formato grande no siempre sale más barato."], m:["L'ORÉAL PARIS","Clarins","Clinique","Garnier","Nivea","ISDIN","Shiseido"], r:["/ofertas-perfumes","/ofertas-salud"]},
  "/ofertas-salud": {h:"Salud por tipo de producto", t:["Comprueba que las tiras reactivas sean las de tu medidor antes de pedirlas."], r:["/ofertas-belleza-y-hogar"]},
  "/ofertas-movilidad-electrica": {h:"Patinetes, bicis y motos eléctricas", t:["Antes de comprar, revisa autonomía, peso y potencia en la tienda y las normas de circulación de tu municipio."], m:["KuKirin","Xiaomi","Cecotec","Joyor"], r:["/ofertas-electronica","/ofertas-neumaticos"]},
  "/ofertas-electronica": {h:"Electrónica por aparato y marca", t:["Compara el modelo exacto: dos referencias parecidas pueden tener distinta memoria o versión."], m:["HP","DJI","Philips Hue","EPSON","BROTHER"], r:["/ofertas-gaming","/ofertas-electrodomesticos"]},
  "/ofertas-gaming": {h:"Gaming por tipo de producto", t:["Comprueba la compatibilidad con tu consola u ordenador antes de elegir por precio."], r:["/ofertas-electronica"]},
  "/ofertas-electrodomesticos": {h:"Electrodomésticos por tipo y marca", t:["En recambios, busca la referencia de tu aparato tal como viene en su etiqueta."], m:["Cecotec","TEFAL","PHILIPS","De'Longhi","Rowenta","AEG"], r:["/ofertas-muebles-y-hogar","/ofertas-electronica"]},
  "/ofertas-muebles-y-hogar": {h:"Muebles y hogar por tipo", t:["Mide el hueco y mira el coste de envío: en muebles pesa mucho en el precio final."], m:["SONGMICS HOME","TotMoble"], r:["/ofertas-electrodomesticos"]},
  "/ofertas-juguetes-y-bebe": {h:"Juguetes y bebé por tipo", t:["Mira la edad recomendada y compra con margen en campaña: los plazos de envío se alargan."], m:["Prenatal","COLORBABY TOYS"], r:["/ofertas-mascotas"]},
  "/ofertas-mascotas": {h:"Para perros, gatos y otras mascotas", t:["En comida, compara el peso del saco además del precio."], m:["Royal Canin","True Origins","Hill's","Pro Plan"], r:["/ofertas-salud"]},
  "/ofertas-gourmet": {h:"Té, café y alimentación", t:["Fíjate en el peso de cada envase y en los gastos de envío."], m:["Tea Shop"], r:["/ofertas-mascotas"]},
  "/ofertas-neumaticos": {h:"Comparar precios de neumáticos por medida y marca", t:["Tu medida está en el flanco del neumático (por ejemplo, 205/55 R16). Búscala y compara el mismo modelo entre tiendas.", "La ecotasa se suma aparte; pregunta también cuánto cuesta el montaje en tu taller.", "Además de la medida, respeta como mínimo el índice de carga y el código de velocidad de la ficha técnica de tu coche.", "La etiqueta europea indica consumo, agarre en mojado y ruido."], m:["MICHELIN","Continental","Pirelli","Bridgestone","Goodyear","Dunlop","HANKOOK"], q:["205/55 R16"], r:["/ofertas-movilidad-electrica"]},
};
// Las mismas guías en inglés (título y párrafos) y los nombres de sus enlaces.
const GUIAS_EN = {
  "/": ["How to pay less", "Before you buy, compare the price of the same product across shops, check what it has cost over the last few days and see whether there is a valid discount code.", "Shipping can change which shop is cheapest: each product page says so when the shop publishes it."],
  "/comparar": ["Where is it cheapest?", "Only identical products are compared here: same EAN code and same size or version. That way the price difference is real, not between similar models.", "Not every product is sold in several shops; the categories below do have comparisons."],
  "/ofertas": ["How to tell if a deal is a deal", "We only show the discount published by the shop and, when we have seen the product at a higher price before, the real drop.", "Compare other shops first and read the coupon's conditions."],
  "/rebajas-enero": ["When do the {año} January sales start in Spain?", "Each shop in Spain picks its own dates. By tradition they start on 7 January, after Epiphany, and many online shops bring them forward.", "To avoid overpaying, save what you like now: you will see whether it really goes down.", "In Spain, the “previous price” of a sale must be the lowest the shop applied in the 30 days before.", "When buying online you generally have 14 calendar days to withdraw; there are exceptions, and return costs depend on the shop."],
  "/ofertas-zapatillas": ["Sneakers by type, brand and model", "The price changes from one size to another. Choose yours on the product page and compare the shops that have it.", "For football boots, choose the sole for the pitch: FG for natural grass, AG for artificial, TF (turf) for hard ground and IC for indoor courts.", "If you are unsure of your size, measure your foot in centimetres at the end of the day and compare it with the brand's guide."],
  "/ofertas-ropa-deportiva": ["Sportswear by garment and brand", "For team kits and training clothes, check the shop's size guide before buying: every brand sizes differently.", "For children's sizes, go by height in centimetres rather than age.", "The discount percentage comes from the previous price each shop publishes: compare the final price too."],
  "/ofertas-moda-urbana": ["Streetwear by garment and brand", "Filter by maximum price or by discount to see the most reduced branded clothes first."],
  "/ofertas-running": ["Everything for running", "The sneakers page also has a running and trail filter, with more models."],
  "/ofertas-joyeria": ["Jewellery by type", "Check the material in the description (silver, steel, gold plating): it explains much of the price difference."],
  "/ofertas-perfumes": ["Cheap perfumes by brand and type", "Look at the millilitres and whether it is eau de toilette, eau de parfum or a gift set: two prices are only comparable for the same version.", "From more to less concentrated: parfum or extrait, eau de parfum, eau de toilette and eau de cologne.", "To compare sizes, divide the price by the millilitres. If it is a tester, check the description for box and cap."],
  "/ofertas-belleza-y-hogar": ["Beauty by area and brand", "Compare the price with the size of the container: a large format is not always cheaper."],
  "/ofertas-salud": ["Health by type of product", "Check that test strips match your meter before ordering them."],
  "/ofertas-movilidad-electrica": ["Electric scooters, bikes and motorbikes", "Before buying, check range, weight and power on the shop's site and your town's traffic rules."],
  "/ofertas-electronica": ["Electronics by device and brand", "Compare the exact model: two similar references may differ in memory or version."],
  "/ofertas-gaming": ["Gaming by type of product", "Check compatibility with your console or computer before choosing by price."],
  "/ofertas-electrodomesticos": ["Appliances by type and brand", "For spare parts, search for your appliance's reference as written on its label."],
  "/ofertas-muebles-y-hogar": ["Furniture and home by type", "Measure the space and check the shipping cost: for furniture it weighs a lot in the final price."],
  "/ofertas-juguetes-y-bebe": ["Toys and baby by type", "Check the recommended age and buy early in busy seasons: delivery times get longer."],
  "/ofertas-mascotas": ["For dogs, cats and other pets", "With pet food, compare the weight of the bag as well as the price."],
  "/ofertas-gourmet": ["Tea, coffee and food", "Check the weight of each pack and the shipping costs."],
  "/ofertas-neumaticos": ["Compare tyre prices by size and brand", "Your size is on the side of the tyre (for example, 205/55 R16). Search for it and compare the same model across shops.", "Spain's recycling fee (ecotasa) is added on top; ask your garage what fitting costs too.", "Besides the size, meet at least the load index and speed rating in your car's technical sheet.", "The EU tyre label shows fuel efficiency, wet grip and noise."],
};
const ENLACES_EN = {"Comparador de precios":"Price comparison", "Chollos y ofertas de hoy":"Today's deals", "Cupones y códigos descuento":"Coupons and discount codes", "Comparar precios de neumáticos":"Compare tyre prices", "Comparar precios de zapatillas":"Compare sneaker prices", "Comparar precios de perfumes":"Compare perfume prices", "Comparar precios de ropa deportiva":"Compare sportswear prices", "Comparar precios de belleza e higiene":"Compare beauty prices", "Cupones descuento":"Discount coupons", "Categorías":"Categories", "Zapatillas en rebajas":"Sneakers on sale", "Ropa deportiva en rebajas":"Sportswear on sale", "Joyas en rebajas":"Jewellery on sale", "Ropa de calle en rebajas":"Streetwear on sale", "Guardados y alertas":"Saved and alerts", "Zapatillas de running y trail":"Running and trail sneakers", "Ropa deportiva":"Sportswear"};
// Las búsquedas de compra más habituales: se enlazan desde la portada y desde todas las guías.
const BUSCADAS = [["/rebajas-enero","Rebajas de enero","January sales"], ["/ofertas-zapatillas","Zapatillas baratas","Cheap sneakers"], ["/ofertas-perfumes","Perfumes baratos","Cheap perfumes"], ["/ofertas-neumaticos","Neumáticos baratos","Cheap tyres"], ["/ofertas-ropa-deportiva","Ropa deportiva barata","Cheap sportswear"]];
async function guia(context, url, ruta, ingles) {
  // Los códigos descuento solo existen en castellano.
  const codigos = ingles || !ruta.startsWith("/ofertas-") ? [] : [...tiendas(await cupones(context, url))].filter(([, t]) => t.cat === ruta).map(([r, t]) => ["Código descuento " + t.nombre, r]);
  const g = GUIAS[ruta];
  if (!g) return "";
  const hoy = new Date(), año = hoy.getUTCFullYear() + (hoy.getUTCMonth() === 11 ? 1 : 0);
  const [h, ...parrafos] = ingles ? GUIAS_EN[ruta] : [g.h, ...g.t];
  // en inglés los enlaces van a la versión /en/ de cada página
  const va = (d) => { const i = d.search(/[?#]/), base = i < 0 ? d : d.slice(0, i); return ingles && existe(base) ? en(base) + (i < 0 ? "" : d.slice(i)) : d; };
  const enlace = ([texto, d]) => `<a href="${va(d)}">${escapa(texto)}</a>`;
  const lista = (titulo, L) => L.length ? `<h3>${titulo}</h3><div class="chips">${L.map(enlace).join("")}</div>` : "";
  let cats = [], subs = [];
  if (ruta.startsWith("/ofertas-")) {
    const r = await leeDato("/datos/resumen.json");
    if (r.ok) cats = (await r.json().catch(() => ({ cats: [] }))).cats;
    const c = cats.find((c) => c.id === ruta.slice(9));
    if (c) subs = c.sub.filter((s) => s.n).map((s) => [ingles ? s.en : s.es, ruta + "?sub=" + s.id]);
  }
  const categoria = (r) => (ingles && (cats.find((c) => c.id === r.slice(9)) || {}).en) || CATEGORIAS[r].cat;
  const buscadas = BUSCADAS.filter(([r]) => r !== ruta && (r !== "/rebajas-enero" || temporada())).map(([r, es, uk]) => [ingles ? uk : es, r]);
  return `<section class="guia w"><h2>${h.replace("{año}", año)}</h2>${parrafos.map((p) => `<p>${p}</p>`).join("")}` +
    await comparadas(ruta, ingles) +
    lista(ingles ? "Popular right now" : "Lo más buscado ahora", buscadas) +
    lista(ingles ? "By type" : "Por tipo", subs) +
    lista("Códigos descuento", codigos) +
    lista(ingles ? "By brand" : "Por marca", (g.m || []).map((m) => [m, ruta + "?marca=" + encodeURIComponent(m)])) +
    lista(ingles ? "Models and sizes" : "Modelos y medidas", (g.q || []).map((q) => [q, "/?q=" + encodeURIComponent(q)])) +
    lista(ingles ? "You may also like" : "También te puede interesar", g.e ? g.e.map(([x, d]) => [(ingles && ENLACES_EN[x]) || x, d]) : (g.r || []).map((r) => [categoria(r), r])) + `</section>`;
}
// Fichas que comparan el mismo producto en varias tiendas, con el precio más bajo de hoy. Van en el HTML para que
// los buscadores lleguen a ellas sin ejecutar nada. En portada y comparador se turnan las categorías.
const direccionFicha = (x) => "/p/" + x.c + "/" + x.r + "/" + x.id + "/" + (llano(x.n).trim().replace(/ /g, "-").slice(0, 70).replace(/-$/, "") || "producto");
async function comparadas(ruta, ingles) {
  const cs = ruta.startsWith("/ofertas-") ? ruta.slice(9) : "";
  if (!cs && ruta !== "/" && ruta !== "/comparar" && ruta !== "/rebajas-enero") return "";
  const r = await leeDato("/datos/comparar-top.json");
  if (!r.ok) return "";
  const d = await r.json().catch(() => null);
  if (!d || !d.items) return "";
  const porCat = new Map(), marcas = {};
  // En la portada, otras fichas en cada visita (como el resto de sus bloques) y como mucho 3 por categoría.
  const azar = ruta === "/", orden = azar ? d.items.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((p) => p[1]) : d.items;
  for (const x of orden) {
    if (!/^m\d+$/.test(x.r || "") || !x.id || !x.i || !(+x.p > 0) || !(x.k > 1) || (cs && x.c !== cs) || (azar && x.c === "neumaticos")) continue;
    const m = x.c + "|" + x.b;
    if ((marcas[m] = (marcas[m] || 0) + 1) > 2) continue;
    if (!porCat.has(x.c)) porCat.set(x.c, []);
    porCat.get(x.c).push(x);
  }
  const L = [], max = ruta === "/comparar" ? 24 : 12;
  if (azar) {
    const van = {}, hay = new Set([...porCat.values()].flat());
    for (const x of orden) if (L.length < max && hay.has(x) && (van[x.c] = (van[x.c] || 0) + 1) <= 3) L.push(x);
  } else for (let i = 0; L.length < max && [...porCat.values()].some((c) => c[i]); i++)
    for (const c of porCat.values()) if (c[i] && L.length < max) L.push(c[i]);
  if (!L.length) return "";
  const euros = (v) => ingles ? "€" + (+v).toFixed(2) : (+v).toFixed(2).replace(".", ",") + " €";
  return `<h3>${ingles ? "Compared across shops today" : "Comparados hoy en varias tiendas"}</h3><ul class="fichas">` +
    L.map((x) => `<li><a href="${(ingles ? "/en" : "") + escapa(direccionFicha(x))}">${escapa(x.n)}</a> <span>${ingles ? "from" : "desde"} ${euros(x.p)} · ${x.k} ${ingles ? "shops" : "tiendas"}</span></li>`).join("") + "</ul>";
}
// Migas de pan en datos estructurados: las mismas que se ven en la página.
const migas = (pasos) => '<script type="application/ld+json">' + JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: pasos.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) }).replace(/</g, "\\u003c") + "</script>";
const conGuia = (res, html) => html ? new HTMLRewriter().on("main", { element(e) { e.after(html, { html: true }); } }).transform(res) : res;

// Sirve una página en inglés o una página de categoría a partir de la página en castellano, cambiando la cabecera.
async function pagina(context, url, ruta, ingles) {
  const cat = CATEGORIAS[ruta];
  const [titulo, desc, extra] = cat ? cat[ingles ? "en" : "es"] : PAGINAS[ruta];
  const hoy = new Date(), rotulo = titulo.replace("{año}", hoy.getUTCFullYear() + (hoy.getUTCMonth() === 11 ? 1 : 0));
  const res = await context.env.ASSETS.fetch(new Request(new URL(cat ? "/" : ruta, url), { headers: { accept: "text/html" } }));
  if (!res.ok) return res;
  const direccion = WEB + (ingles ? en(ruta) : ruta);
  const contenido = (v) => ({ element(e) { e.setAttribute("content", v); } });
  let w = new HTMLRewriter()
    .on("title", { element(e) { e.setInnerContent(rotulo); } })
    .on('meta[name="description"]', contenido(desc))
    .on('meta[property="og:title"]', contenido(rotulo))
    .on('meta[property="og:description"]', contenido(desc))
    .on('meta[property="og:url"]', contenido(direccion))
    .on('link[rel="canonical"]', { element(e) { e.setAttribute("href", direccion); } })
    .on('script[type="application/ld+json"]', { element(e) { e.remove(); } });
  if (ingles) w = w
    .on("html", { element(e) { e.setAttribute("lang", "en"); } })
    .on("head", { element(e) { e.prepend('<script src="/en.js"></script>', { html: true }); } })
    .on('meta[property="og:locale"]', contenido("en_GB"))
    .on("a[href]", { element(e) {
      const h = e.getAttribute("href"), i = h.search(/[?#]/), base = i < 0 ? h : h.slice(0, i);
      if (existe(base)) e.setAttribute("href", en(base) + (i < 0 ? "" : h.slice(i)));
    } });
  if (ingles && ruta === "/") w = w
    .on("#h1", { element(e) { e.setInnerContent("Find a product and see where it costs less"); } })
    .on("#sub", { element(e) { e.setInnerContent("Deals from affiliate shops, the same product compared across shops and current coupons."); } });
  if (cat && cat.noindex) w = w.on("head", { element(e) { e.append('<meta name="robots" content="noindex,follow">', { html: true }); } });
  if (cat && cat.cat && !ingles) w = w.on("head", { element(e) { e.append(migas([["Inicio", WEB + "/"], ["Categorías", WEB + "/categorias"], [cat.cat, direccion]]), { html: true }); } });
  if (cat) w = w
    .on("#h1", { element(e) { e.setInnerContent(extra, { html: true }); } })
    .on("#sub", { element(e) { e.setInnerContent(desc); } });
  else if (extra) w = w.on("main", { element(e) { e.setInnerContent(extra, { html: true }); } });
  const h = new Headers(res.headers);
  h.delete("etag"); h.delete("content-length");
  h.set("content-language", ingles ? "en" : "es");
  return idioma(conGuia(w.transform(new Response(res.body, { status: 200, headers: h })), ruta === "/" && url.search ? "" : await guia(context, url, ruta, ingles)), ruta, ingles);
}

// Imágenes de producto: las de los feeds autorizados, en el tamaño de la ficha.
const grande = (u) => String(u).replace("w=200&h=200", "w=600&h=600");
const llano = (t) => " " + String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const textoAlt = (n, b) => b && !llano(n).includes(llano(b)) ? n + " - " + b : n;
// Sitemap de imágenes: las fichas con mayor diferencia entre tiendas, sacadas de los datos del día.
async function sitemapImagenes(context, url) {
  const r = await leeDato("/datos/comparar-top.json");
  const items = r.ok ? (await r.json().catch(() => ({ items: [] }))).items : [];
  const xml = items.filter((x) => x.i && x.id && /^m\d+$/.test(x.r || "")).map((x) => {
    return `<url><loc>${escapa(WEB + direccionFicha(x))}</loc><image:image><image:loc>${escapa(grande(x.i))}</image:loc></image:image></url>`;
  }).join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${xml}\n</urlset>\n`,
    { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
}

// Fichas de producto (/p/categoría/trozo/huella/nombre): la misma plantilla. Solo se indexan las que comparan tiendas.
const huella = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const escapa = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
async function ficha(context, url, ruta, ingles) {
  const res = await context.env.ASSETS.fetch(new Request(new URL("/", url), { headers: { accept: "text/html" } }));
  if (!res.ok) return res;
  const partes = ruta.split("/"), h = partes[4];
  let it = null;
  const c = await context.env.ASSETS.fetch(new Request(new URL("/comparar.json", url)));
  if (c.ok) it = (await c.json()).items.find((i) => i.o.some((o) => huella(o.l) === h));
  let dato = null, trozo = null, alto = 0; // ficha con datos del día: imagen, marca, precio mínimo y tiendas
  // ficha de un producto que venden varias tiendas: /p/categoría/m<trozo>/EAN/nombre
  if (!it && /^m\d+$/.test(partes[3] || "") && /^[a-z0-9-]+$/.test(partes[2] || "")) {
    // al cambiar el catálogo un producto puede pasar al trozo de al lado: se mira también ahí
    const k = +partes[3].slice(1);
    for (const j of [k, k - 1, k + 1]) {
      if (j < 0) continue;
      const m = await leeDato("/datos/m-" + partes[2] + "-" + j + ".json");
      const a = m.ok && (await m.json().catch(() => ({ items: [] }))).items.find((x) => x[6] === h);
      if (a) {
        dato = a; trozo = "m" + j; it = { n: a[0] };
        // el precio más alto sale de la ficha: todas las tiendas y variantes
        const f = await leeDato("/datos/f-" + partes[2] + "-" + j + ".json");
        const ficha = f.ok && (await f.json().catch(() => ({ items: {} }))).items[h];
        if (ficha) alto = Math.max(...ficha.v.flatMap((v) => v[2].map((o) => o[1])));
        break;
      }
    }
  }
  const nombre = it ? it.n : (partes[5] || "").replace(/-/g, " ").replace(/^./, (x) => x.toUpperCase()) || "Producto";
  if (trozo && trozo !== partes[3]) partes[3] = trozo;
  const titulo = nombre + (ingles ? ": price" : ": precio") + " | UnBuenPrecio", direccion = WEB + (ingles ? "/en" : "") + (trozo ? partes.join("/") : ruta);
  const imagen = dato ? grande(dato[2]) : it && it.i ? grande(it.i) : "";
  const marca = dato ? dato[1] : it && it.b;
  const desc = ingles ? nombre + ": price, shops and price history." : nombre + ": precio, tiendas donde comprarlo y evolución del precio.";
  const contenido = (v) => ({ element(e) { e.setAttribute("content", v); } });
  let w = new HTMLRewriter()
    .on("title", { element(e) { e.setInnerContent(titulo); } })
    .on('meta[name="description"]', contenido(desc))
    .on('meta[property="og:title"]', contenido(titulo))
    .on('meta[property="og:description"]', contenido(desc))
    .on('meta[property="og:url"]', contenido(direccion))
    .on('link[rel="canonical"]', { element(e) { e.setAttribute("href", direccion); } })
    .on('script[type="application/ld+json"]', { element(e) { e.remove(); } })
    .on("#h1", { element(e) { e.setInnerContent(escapa(nombre), { html: true }); } })
    .on("#sub", { element(e) { e.setInnerContent(""); } });
  if (imagen) {
    // La foto va ya en el HTML, para que se pueda rastrear; app.js la sustituye por la ficha completa.
    w = w
      .on('meta[property="og:image"]', contenido(imagen))
      .on("#v", { element(e) { e.append(`<figure class="previa"><img src="${escapa(imagen)}" alt="${escapa(textoAlt(nombre, marca))}" width="600" height="600" fetchpriority="high"></figure>`, { html: true }); } });
  }
  if (dato && imagen) {
    const producto = { "@context": "https://schema.org", "@type": "Product", name: nombre, image: [imagen], url: direccion,
      offers: { "@type": "AggregateOffer", priceCurrency: "EUR", lowPrice: (dato[3] / 100).toFixed(2), offerCount: dato[5].length } };
    if (alto * 100 >= dato[3]) producto.offers.highPrice = alto.toFixed(2);
    if (marca) producto.brand = { "@type": "Brand", name: marca };
    if (/^\d{13}$/.test(h)) producto.gtin13 = h;
    w = w.on("head", { element(e) { e.append('<script type="application/ld+json">' + JSON.stringify(producto).replace(/</g, "\\u003c") + "</script>", { html: true }); } });
  }
  const seccion = CATEGORIAS["/ofertas-" + partes[2]];
  if (it && seccion && !ingles) w = w.on("head", { element(e) { e.append(migas([["Inicio", WEB + "/"], ["Categorías", WEB + "/categorias"], [seccion.cat, WEB + "/ofertas-" + partes[2]], [nombre, direccion]]), { html: true }); } });
  if (!it) w = w.on("head", { element(e) { e.append('<meta name="robots" content="noindex,follow">', { html: true }); } });
  if (ingles) w = w
    .on("html", { element(e) { e.setAttribute("lang", "en"); } })
    .on("head", { element(e) { e.prepend('<script src="/en.js"></script>', { html: true }); } })
    .on("a[href]", { element(e) { const a = e.getAttribute("href"); if (existe(a)) e.setAttribute("href", en(a)); } });
  const cabeceras = new Headers(res.headers);
  cabeceras.delete("etag"); cabeceras.delete("content-length");
  cabeceras.set("content-language", ingles ? "en" : "es");
  return idioma(w.transform(new Response(res.body, { status: 200, headers: cabeceras })), ruta, ingles);
}

// Las rebajas de enero solo existen en diciembre y enero; el resto del año llevan a la portada.
const temporada = () => [11, 0].includes(new Date().getUTCMonth());

// Páginas «código descuento X»: salen solas de cupones.html (secciones con data-sobre y algún código sin caducar).
// Al caducar el último código, la página redirige a /cupones y desaparece del sitemap.
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function tiendas(html) {
  const hoy = new Date().toISOString().slice(0, 10), out = new Map();
  for (const m of html.split('<details class="more"')[0].matchAll(/<section([^>]*)><h2>[^<]+<\/h2>([\s\S]*?)<\/section>/g)) {
    const dato = (n) => (m[1].match(new RegExp(`data-${n}="([^"]*)"`)) || [])[1] || "";
    const nombre = dato("nombre"), sobre = dato("sobre");
    if (!nombre || !sobre) continue;
    const vivos = [...m[2].matchAll(/<article class="k" data-fin="([^"]+)">[\s\S]*?<\/article>/g)].filter((k) => k[1] >= hoy).map((k) => k[0]);
    const conCodigo = vivos.filter((k) => k.includes("data-c="));
    if (conCodigo.length) out.set("/codigo-descuento-" + slug(nombre), { nombre, sobre, cat: dato("cat"), vivos, n: conCodigo.length, titulos: conCodigo.map((k) => (k.match(/<b>([^<]+)<\/b>/) || [])[1]).filter(Boolean) });
  }
  return out;
}
const cupones = async (context, url) => {
  const r = await context.env.ASSETS.fetch(new Request(new URL("/cupones", url), { headers: { accept: "text/html" } }));
  return r.ok ? r.text() : "";
};

const ESTILO_CODIGO = `<style>.sobre{font-size:1rem;line-height:1.6;margin:0 4px 18px;color:#3a3a3c}.pasos{background:#fff;border-radius:18px;padding:16px 16px 16px 36px;font-size:.92rem;line-height:1.7;color:#3a3a3c}.ir{display:block;margin:14px 4px 0;font-weight:600;color:#0066cc}.pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.pg a{background:#fff;border-radius:16px;padding:10px;text-decoration:none;color:inherit;display:flex;flex-direction:column;gap:6px;min-width:0}.pg img{width:100%;aspect-ratio:1;object-fit:contain}.pg span{font-size:.82rem;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.pg b{font-size:1.05rem}.pg s{font-size:.8rem;font-weight:500;color:#6e6e73;margin-left:6px}</style>`;

// Productos de la tienda que hay en nuestros catálogos (solo con foto); se piden desde el navegador.
const GUION_CODIGO = `<script>(function(){document.querySelectorAll(".cp").forEach(function(b){b.addEventListener("click",function(){var c=b.dataset.c;if(navigator.clipboard)navigator.clipboard.writeText(c).then(function(){b.textContent="¡Copiado!"},function(){b.textContent=c});else b.textContent=c})});
var caja=document.getElementById("prod"),g=caja.querySelector(".pg"),n=caja.dataset.tienda;
Promise.all(["/catalogo.json","/catalogo2.json","/ofertas.json","/ofertas2.json","/ofertas3.json"].map(function(u){return fetch(u).then(function(r){return r.ok?r.json():null}).catch(function(){return null})})).then(function(R){var L=[],ya={};
R.forEach(function(d){if(!d||Date.now()-new Date(d.fecha)>7*864e5)return;d.items.forEach(function(x){var t=x.t||(d.tienda.indexOf(",")>-1?x.b:d.tienda);if(t===n&&x.i&&x.l&&x.p&&!ya[x.n]&&!/garant[ií]a|recambio|repuesto|piezas/i.test(x.n)){ya[x.n]=1;L.push(x)}})});
var dto=function(x){return x.o?1-x.p/x.o:0};L.sort(function(a,b){return dto(b)-dto(a)});
function eur(v){return String(v).replace(".",",")+" €"}
function pon(){var x=L.shift();if(!x)return;var a=document.createElement("a");a.href=x.l;a.target="_blank";a.rel="sponsored noopener";var im=document.createElement("img");im.loading="lazy";im.alt=x.n;im.onerror=function(){a.remove();pon();if(!g.children.length)caja.hidden=true};im.src=x.i;var s=document.createElement("span");s.textContent=x.n;var p=document.createElement("b");p.textContent=eur(x.p);if(x.o&&dto(x)>0){var o=document.createElement("s");o.textContent=eur(x.o);p.appendChild(o)}a.append(im,s,p);g.appendChild(a);caja.hidden=false}
for(var i=0;i<8;i++)pon()})})()</script>`;

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
// El primer código vivo de la tienda, con su fecha: es lo que se ve en Google.
const primero = (t) => {
  const k = t.vivos.find((v) => v.includes("data-c=")) || "", m = (re) => (k.match(re) || [])[1] || "";
  return { codigo: m(/data-c="([^"]+)"/), oferta: m(/<b>([^<]+)<\/b>/), fin: m(/data-fin="([^"]+)"/).split("-").reverse().join("/") };
};
function paginaCodigo(html, ruta, t, otras) {
  const hoy = new Date(), c = primero(t), base = `Código descuento ${t.nombre} ${MESES[hoy.getUTCMonth()]} ${hoy.getUTCFullYear()}`;
  const titulo = (base + ": " + c.oferta).length <= 65 ? base + ": " + c.oferta : base + " | UnBuenPrecio";
  // Las fechas muy lejanas son «sin caducidad» en la red: no se anuncian.
  const hasta = +c.fin.slice(-4) <= hoy.getUTCFullYear() + 1 ? `, hasta el ${c.fin}` : "";
  const resumen = `Código ${c.codigo}: ${c.oferta} en ${t.nombre}${hasta}.${t.n > 1 ? ` Hay ${t.n} códigos vigentes.` : ""} Cópialo, pégalo antes de pagar y mira las condiciones.`;
  const desc = resumen.length > 160 ? resumen.slice(0, 157).replace(/\s+\S*$/, "") + "…" : resumen;
  const meta = (s, re, v) => s.replace(re, (_, a, b) => a + v + b);
  let w = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${titulo}</title>`).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "");
  w = meta(w, /(<link rel="canonical" href=")[^"]*(")/, WEB + ruta);
  w = meta(w, /(<meta name="description" content=")[^"]*(")/, desc);
  w = meta(w, /(<meta property="og:title" content=")[^"]*(")/, titulo);
  w = meta(w, /(<meta property="og:description" content=")[^"]*(")/, desc);
  w = meta(w, /(<meta property="og:url" content=")[^"]*(")/, WEB + ruta);
  const cuerpo = `<main><h1>Código descuento ${t.nombre}</h1><p class="sobre">${t.sobre}</p><h2>${t.vivos.length === 1 ? "Código vigente" : "Códigos y promociones vigentes"}</h2>${t.vivos.join("")}
<h2>Cómo usar el código</h2><ol class="pasos"><li>Copia el código con el botón.</li><li>Entra en la tienda con «Ir a la tienda» y añade lo que quieras al carrito.</li><li>Pega el código en la casilla de descuento antes de pagar y comprueba que el total baja.</li><li>Si no baja, revisa el importe mínimo, los productos excluidos y la fecha.</li></ol>
<section id="prod" data-tienda="${t.nombre}" hidden><h2>Productos de ${t.nombre}</h2><div class="pg"></div></section>
${otras.length ? `<h2>Más códigos descuento</h2><p class="sobre">${otras.map(([r, o]) => `<a href="${r}">Código ${o.nombre}</a>`).join(" · ")}</p>` : ""}
${t.cat && CATEGORIAS[t.cat] ? `<a class="ir" href="${t.cat}">Ver ofertas de ${CATEGORIAS[t.cat].cat.toLowerCase()}</a>` : ""}<a class="ir" href="/cupones">Ver los cupones de todas las tiendas</a></main>`;
  w = w.replace(/<main>[\s\S]*<\/main>/, () => cuerpo).replace("</head>", () => ESTILO_CODIGO + "</head>");
  return w.slice(0, w.lastIndexOf("<script>")) + GUION_CODIGO + '<script src="/cab.js?v=202701021741"></script></body></html>';
}

async function atender(context) {
  const url = new URL(context.request.url);
  const old = ["nido-web-89c.pages.dev", "unbuenprecio.pages.dev", "www.unbuenprecio.com"];
  if (old.includes(url.hostname)) {
    url.hostname = "unbuenprecio.com";
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }
  const p = url.pathname;
  if (p.startsWith("/datos/")) return servirDato(context.request, url);
  if (p === "/en") return Response.redirect(new URL("/en/" + url.search, url).toString(), 301);
  if (p.startsWith("/en/")) {
    const ruta = p.slice(3).replace(/\.html$/, "").replace(/^\/index$/, "/");
    if (ruta.startsWith("/p/")) return ficha(context, url, ruta, true);
    if (!existe(ruta) || (ruta === "/rebajas-enero" && !temporada())) return Response.redirect(new URL("/en/", url).toString(), 302);
    if (en(ruta) !== p) return Response.redirect(new URL(en(ruta) + url.search, url).toString(), 301);
    return pagina(context, url, ruta, true);
  }
  const limpia = p.replace(/(\.html|\/)$/, "");
  if (p.startsWith("/p/")) return ficha(context, url, p, false);
  if (p === "/sitemap-imagenes.xml") return sitemapImagenes(context, url);
  if (p === "/sitemap.xml") {
    const res = await context.next();
    if (!res.ok) return res;
    let xml = await res.text();
    if (!temporada()) xml = xml.replace(/<url><loc>[^<]*\/rebajas-enero<\/loc>.*?<\/url>\n?/g, "");
    const extra = [...tiendas(await cupones(context, url)).keys()].map((r) => `<url><loc>${WEB + r}</loc></url>\n`).join("");
    const h = new Headers(res.headers);
    h.delete("etag"); h.delete("content-length");
    return new Response(xml.replace("</urlset>", () => extra + "</urlset>"), { status: 200, headers: h });
  }
  if (limpia.startsWith("/codigo-descuento-")) {
    const html = await cupones(context, url), todas = tiendas(html), t = todas.get(limpia);
    if (!t) return Response.redirect(new URL("/cupones", url).toString(), 302);
    if (limpia !== p) return Response.redirect(new URL(limpia + url.search, url).toString(), 301);
    return new Response(paginaCodigo(html, limpia, t, [...todas].filter(([r]) => r !== limpia)), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, must-revalidate" } });
  }
  if (limpia === "/rebajas-enero" && !temporada()) return Response.redirect(new URL("/", url).toString(), 302);
  // Categoría sin productos desde que se quitó Waterdrop: a la portada.
  if (limpia === "/ofertas-hogar-y-agua") return Response.redirect(new URL("/", url).toString(), 302);
  if (Object.prototype.hasOwnProperty.call(CATEGORIAS, limpia)) {
    if (limpia !== p) return Response.redirect(new URL(limpia + url.search, url).toString(), 301);
    return pagina(context, url, limpia, false);
  }
  const res = await context.next();
  if (Object.prototype.hasOwnProperty.call(PAGINAS, p) && res.status === 200 && (res.headers.get("content-type") || "").includes("text/html")) {
    if (p !== "/" || url.search) return idioma(res, p, false);
    const h = new Headers(res.headers);
    h.delete("etag"); h.delete("content-length");
    return idioma(conGuia(new Response(res.body, { status: 200, headers: h }), await guia(context, url, p)), p, false);
  }
  return res;
}

// Medidor de tiempo y clics (contador propio de Keko, sin cookies), añadido a todas las páginas.
const MEDIDOR = "/* Tiempo en la web y clics, para el contador propio: sin cookies y sin guardar nada en el navegador */\n(function () {\n  var casa = location.hostname.replace(/^www\\./, '');\n  if (!/^(golemplay|unbuenprecio)\\.com$/.test(casa) || navigator.webdriver || !navigator.sendBeacon) return;\n  var seg = 0, ult = Date.now(), ref = '';\n  try { ref = new URL(document.referrer).hostname.replace(/^www\\./, ''); } catch (e) {}\n  function envia(d) { d.p = location.pathname; try { navigator.sendBeacon('https://mis-visitas.kekoolie.workers.dev/m', JSON.stringify(d)); } catch (e) {} }\n  if (ref !== casa) {\n    envia({ e: 1 });\n    var q = new URLSearchParams(location.search), de = q.get('utm_source');\n    if (de) envia({ c: ('Llegada ' + de + ' ' + (q.get('utm_campaign') || '')).trim().slice(0, 70), d: location.pathname });\n  }\n  ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart', 'touchmove', 'wheel'].forEach(function (t) {\n    addEventListener(t, function () { ult = Date.now(); }, { capture: true, passive: true });\n  });\n  setInterval(function () { if (document.visibilityState === 'visible' && Date.now() - ult < 60000) seg++; }, 1000);\n  function suelta() { if (seg) { envia({ t: seg }); seg = 0; } }\n  addEventListener('pagehide', suelta);\n  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') suelta(); });\n  addEventListener('click', function (ev) {\n    var a = ev.target.closest && ev.target.closest('a[href], .chips button, .cu-a button');\n    if (!a) return;\n    var img = a.querySelector('img'), caja = a.closest('article'), titulo = caja && caja.querySelector('h2, h3');\n    var que = (a.getAttribute('aria-label') || a.innerText || (img && img.alt) || '').replace(/\\s+/g, ' ').trim(), donde = 'filtro';\n    if (a.href) {\n      var u; try { u = new URL(a.href, location.href); } catch (e) { return; }\n      if (!/^https?:$/.test(u.protocol)) return;\n      var sitio = u.hostname.replace(/^www\\./, '');\n      donde = sitio === casa ? u.pathname : sitio;\n    }\n    if (a._x) { que = a._x.n; donde = a._x.tienda; }\n    else if (titulo) que = titulo.innerText.trim() + ': ' + que;\n    envia({ c: que.slice(0, 70) || '(sin texto)', d: donde });\n  }, true);\n})();\n";
// Visitas de Keko fuera de los contadores: /?nocontar marca el navegador y /?contar lo desmarca.
const AVISO = (texto) => `<div role="status" style="position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;max-width:520px;margin:auto;background:#1d2939;color:#fff;border-radius:14px;padding:14px 18px;font:600 15px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 8px 30px #0005" onclick="this.remove()">${texto}</div>`;
const COOKIE = (v, t) => `nocontar=${v}; Path=/; Max-Age=${t}; Secure; SameSite=Lax; HttpOnly`;

export async function onRequest(context) {
  const q = new URL(context.request.url).searchParams;
  const marcar = q.has("nocontar"), desmarcar = !marcar && q.has("contar");
  const sin = marcar || (!desmarcar && /(^|;\s*)nocontar=1(;|$)/.test(context.request.headers.get("cookie") || ""));
  if (sin || desmarcar) {
    // Sin «304»: la copia que guarda el navegador podría llevar aún el contador.
    const request = new Request(context.request);
    request.headers.delete("if-none-match");
    request.headers.delete("if-modified-since");
    const original = context;
    context = { request, env: original.env, next: () => original.next(request) };
  }
  let res = await atender(context);
  if (res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html")) return res;
  if (sin || desmarcar) {
    res = new Response(res.body, res);
    res.headers.delete("etag");
    res.headers.delete("last-modified");
    res.headers.set("cache-control", "private, no-cache, no-transform");
    if (marcar) res.headers.append("set-cookie", COOKIE(1, 34560000));
    if (desmarcar) res.headers.append("set-cookie", COOKIE("", 0));
  }
  const extra = (sin ? "" : "<script>" + MEDIDOR + "</script>") +
    (marcar ? AVISO("Tus visitas ya no cuentan en este navegador") : desmarcar ? AVISO("Tus visitas vuelven a contar en este navegador") : "");
  // La portada sale ya con su cabecera (clase «portada»), para que no salte cuando app.js la completa.
  const u = new URL(context.request.url);
  const portada = (u.pathname === "/" || u.pathname === "/en/") && !(u.searchParams.get("q") || "").trim();
  if (!extra && !portada) return res;
  let w = new HTMLRewriter();
  if (portada) w = w.on("body", { element(e) { e.setAttribute("class", "portada"); } });
  if (extra) w = w.on("body", { element(e) { e.append(extra, { html: true }); } });
  return w.transform(res);
}
