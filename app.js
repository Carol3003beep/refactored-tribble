// ===== VARIABLE GLOBAL - Usuario logueado =====
let usuarioActual = null;

// ===== DATOS DE SERVICIOS =====
const servicios = [
  "Soldadura",
  "Piping",
  "Medición de Puesta Tierra",
  "Abandono de Pozo",
  "Estructuras Metálicas",
  "Tornería",
  "Otro",
];

const emailFacturacion = "facturacion@base1dmg.com";
const numeroWhatsApp = "5492970000000";

// ===== FUNCIONES DE NAVEGACIÓN =====

// Abrir la barra lateral
function abrirSidebar() {
  document.getElementById("sidebar").classList.add("activa");
}

// Cerrar la barra lateral
function cerrarSidebarMenu() {
  document.getElementById("sidebar").classList.remove("activa");
}

// Toggle (abrir/cerrar) la barra lateral
function toggleSidebar() {
  abrirSidebar();
}

// Mostrar una sección y ocultar las otras
function mostrarSeccion(nombre) {
  document.querySelectorAll(".seccion").forEach(s => s.classList.remove("activa"));
  const sec = document.getElementById(nombre);
  if (sec) sec.classList.add("activa");
  if (["formulario", "remito", "factura"].includes(nombre)) {
    document.getElementById("portada").style.display = "none";
  }
  cerrarSidebarMenu();
}

// ===== FUNCIONES DE LOGIN =====

// Validar email y clave contra la lista de USUARIOS (desde usuarios.js)
function validarLogin(email, clave) {
  for (const user of USUARIOS) {
    if (user.email === email && user.clave === clave) {
      return user;
    }
  }
  return null;
}

// Manejar el envío del formulario de login
function manejarLogin(e) {
  e.preventDefault();
  
  const email = document.getElementById("email-login").value;
  const clave = document.getElementById("clave-login").value;
  const user = validarLogin(email, clave);
  
  if (user) {
    // Login exitoso
    usuarioActual = user;
    localStorage.setItem("usuarioLogueado", JSON.stringify(user));
    
    // Ocultar login, mostrar app
    document.getElementById("pantalla-login").classList.remove("activa");
    document.getElementById("app-principal").style.display = "flex";
    
    mostrarUsuarioLogueado();
    document.getElementById("formulario-login").reset();
    document.getElementById("mensaje-error-login").style.display = "none";
  } else {
    // Login fallido
    document.getElementById("mensaje-error-login").style.display = "block";
    document.getElementById("clave-login").value = "";
  }
}

// Mostrar el nombre del usuario en la barra lateral
function mostrarUsuarioLogueado() {
  const div = document.getElementById("usuario-logueado");
  if (usuarioActual) {
    div.innerHTML = `👤 ${usuarioActual.nombre} ${usuarioActual.apellido}<br><small>${usuarioActual.email}</small>`;
  }
}

// Cerrar sesión
function cerrarSesion() {
  if (confirm("¿Estás seguro de que querés cerrar sesión?")) {
    usuarioActual = null;
    localStorage.removeItem("usuarioLogueado");
    document.getElementById("pantalla-login").classList.add("activa");
    document.getElementById("app-principal").style.display = "none";
  }
}

// Revisar si hay usuario guardado en localStorage
function revisarSesion() {
  const saved = localStorage.getItem("usuarioLogueado");
  if (saved) {
    usuarioActual = JSON.parse(saved);
    document.getElementById("pantalla-login").classList.remove("activa");
    document.getElementById("app-principal").style.display = "flex";
    mostrarUsuarioLogueado();
  }
}

// ===== FUNCIONES DE TRABAJOS =====

// Llenar el dropdown de servicios
function llenarServicios() {
  const select = document.getElementById("servicio-realizado");
  for (const servicio of servicios) {
    const opt = document.createElement("option");
    opt.value = servicio;
    opt.textContent = servicio;
    select.appendChild(opt);
  }
}

// Generar número de orden automático
function generarNumeroOrden() {
  let n = localStorage.getItem("ultimoNumeroOrden") || 0;
  n = parseInt(n) + 1;
  localStorage.setItem("ultimoNumeroOrden", n);
  return "OT-" + String(n).padStart(5, "0");
}

// Actualizar el campo de número de orden en el formulario
function actualizarNumeroOrden() {
  document.getElementById("numero-orden").value = generarNumeroOrden();
}

// Guardar un trabajo en localStorage
function guardarTrabajo(e) {
  e.preventDefault();
  
  const trabajo = {
    numeroOrden: document.getElementById("numero-orden").value,
    fecha: document.getElementById("fecha-trabajo").value,
    cliente: document.getElementById("cliente").value,
    servicio: document.getElementById("servicio-realizado").value,
    materiales: document.getElementById("materiales").value,
    observaciones: document.getElementById("observaciones").value,
    email: document.getElementById("email-destino").value,
    whatsapp: document.getElementById("whatsapp-destino").value,
    fechaRegistro: new Date().toLocaleString("es-AR"),
  };
  
  let trabajos = JSON.parse(localStorage.getItem("trabajos")) || [];
  trabajos.push(trabajo);
  localStorage.setItem("trabajos", JSON.stringify(trabajos));
  
  // Generar PDF
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.text("REMITO DE TRABAJO", 20, 20);
  doc.text("Numero: " + trabajo.numeroOrden, 20, 30);
  doc.text("Fecha: " + trabajo.fecha, 20, 40);
  doc.text("Cliente: " + trabajo.cliente, 20, 50);
  doc.text("Servicio: " + trabajo.servicio, 20, 60);
  doc.save("Remito_" + trabajo.numeroOrden + ".pdf");
  
  document.getElementById("forma-trabajo").reset();
  actualizarNumeroOrden();
  mostrarTrabajos();
  alert("✅ Trabajo guardado y PDF descargado!");
}

// Mostrar todos los trabajos en una tabla
function mostrarTrabajos() {
  const cont = document.getElementById("contenedor-tabla");
  let trabajos = JSON.parse(localStorage.getItem("trabajos")) || [];
  
  if (trabajos.length === 0) {
    cont.innerHTML = '<div class="sin-trabajos">No hay trabajos registrados</div>';
    return;
  }
  
  let html = '<table><thead><tr><th>Nº Orden</th><th>Fecha</th><th>Cliente</th><th>Servicio</th><th>Acciones</th></tr></thead><tbody>';
  for (let i = 0; i < trabajos.length; i++) {
    const t = trabajos[i];
    html += `<tr><td>${t.numeroOrden}</td><td>${t.fecha}</td><td>${t.cliente}</td><td>${t.servicio}</td><td><button class="btn-accion btn-eliminar" onclick="eliminarTrabajo(${i})">🗑️ Borrar</button></td></tr>`;
  }
  html += '</tbody></table>';
  cont.innerHTML = html;
}

// Eliminar un trabajo
function eliminarTrabajo(i) {
  if (confirm("¿Borrar este trabajo?")) {
    let trabajos = JSON.parse(localStorage.getItem("trabajos")) || [];
    trabajos.splice(i, 1);
    localStorage.setItem("trabajos", JSON.stringify(trabajos));
    mostrarTrabajos();
  }
}

// ===== ARRANQUE DE LA APP =====
document.addEventListener("DOMContentLoaded", function() {
  // Revisar si hay usuario logueado
  revisarSesion();
  
  // Si hay usuario, cargar los datos
  if (usuarioActual) {
    llenarServicios();
    actualizarNumeroOrden();
    mostrarTrabajos();
    document.getElementById("forma-trabajo").addEventListener("submit", guardarTrabajo);
  }
});
