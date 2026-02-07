// =======================
// Clase Producto
// =======================
class Producto {
  constructor(nombre, categoria = "General", destacado = false) {
    this.nombre = nombre;
    this.categoria = categoria;
    this.destacado = destacado;
  }

  alternarDestacado() {
    this.destacado = !this.destacado;
  }

  editarNombre(nuevoNombre) {
    if (nuevoNombre && nuevoNombre.trim() !== "") {
      this.nombre = nuevoNombre.trim();
    }
  }
}

// =======================
// Clase ProductoBiblioteca (para la nueva sección)
// =======================
class ProductoBiblioteca {
  constructor(nombre, marca, estado = "Sin usar", calificacion = null) {
    this.nombre = nombre;
    this.marca = marca;
    this.estado = estado;
    this.calificacion = calificacion;
    this.id = Date.now() + Math.random(); // ID único
  }
}

// =======================
// Colección Maquillaje (original)
// =======================
class ColeccionMaquillaje {
  constructor() {
    const data = JSON.parse(localStorage.getItem("coleccion")) || [];
    this.productos = data.map(
      p => new Producto(p.nombre, p.categoria, p.destacado)
    );
  }

  guardar() {
    localStorage.setItem("coleccion", JSON.stringify(this.productos));
  }

  agregar(nombre, categoria) {
    this.productos.push(new Producto(nombre, categoria));
    this.guardar();
    this.render();
    mostrarToast("Producto agregado ➕");
  }

  editar(index, nuevoNombre) {
    this.productos[index].editarNombre(nuevoNombre);
    this.guardar();
    this.render();
    mostrarToast("Producto renombrado ✏️");
  }

  alternarDestacado(index) {
    this.productos[index].alternarDestacado();
    this.guardar();
    this.render();
    mostrarToast("Favorito actualizado 💖");
  }

  eliminar(index) {
    this.productos.splice(index, 1);
    this.guardar();
    this.render();
    mostrarToast("Producto eliminado 🗑️");
  }

  render(favoritos = false) {
    listaProductos.innerHTML = "";

    const mostrar = favoritos
      ? this.productos.filter(p => p.destacado)
      : this.productos;

    mostrar.forEach((producto, index) => {
      const li = document.createElement("li");

      li.innerHTML = `
        <span>${producto.nombre} (${producto.categoria}) ${producto.destacado ? "🌟" : ""}</span>
        <div>
          <button class="editar">✏️</button>
          <button class="destacar">${producto.destacado ? "💔" : "💖"}</button>
          <button class="eliminar">🗑️</button>
        </div>
      `;

      li.querySelector(".editar").onclick = () => {
        const nuevo = prompt("Renombrar producto:", producto.nombre);
        if (nuevo) this.editar(index, nuevo);
      };

      li.querySelector(".destacar").onclick = () => {
        this.alternarDestacado(index);
      };

      li.querySelector(".eliminar").onclick = () => {
        li.classList.add("fade-out");
        setTimeout(() => this.eliminar(index), 400);
      };

      listaProductos.appendChild(li);
    });

    actualizarContador();
  }
}

// =======================
// Biblioteca de Maquillaje (nueva funcionalidad)
// =======================
class BibliotecaMaquillaje {
  constructor() {
    const data = JSON.parse(localStorage.getItem("biblioteca")) || [];
    this.productos = data.map(
      p => Object.assign(new ProductoBiblioteca(), p)
    );
  }

  guardar() {
    localStorage.setItem("biblioteca", JSON.stringify(this.productos));
  }

  agregar(nombre, marca, estado, calificacion) {
    this.productos.push(new ProductoBiblioteca(nombre, marca, estado, calificacion));
    this.guardar();
    this.render();
    mostrarMensajeExito("¡Producto agregado exitosamente!");
  }

  eliminar(id) {
    this.productos = this.productos.filter(p => p.id !== id);
    this.guardar();
    this.render();
    mostrarMensajeExitoProducto();
  }

  render() {
    const contenedor = document.getElementById("listaProductosColeccion");
    const contador = document.getElementById("totalProductosColeccion");
    
    if (!contenedor) return;
    
    contenedor.innerHTML = "";
    contador.textContent = this.productos.length;

    this.productos.forEach(producto => {
      const card = document.createElement("div");
      card.className = "producto-card";

      const estadoClass = producto.estado.toLowerCase().replace(" ", "-");
      
      card.innerHTML = `
        <h4>${producto.nombre}</h4>
        <div class="producto-marca">🎨 ${producto.marca}</div>
        <div class="producto-estado estado-${estadoClass}">
          ${producto.estado.toUpperCase()}
        </div>
        ${producto.calificacion ? `
          <div class="producto-calificacion">
            ⭐ ${producto.calificacion}/10
          </div>
        ` : ''}
        <button class="btn-eliminar-producto" onclick="biblioteca.eliminar(${producto.id})">
          🗑️ Eliminar
        </button>
      `;

      contenedor.appendChild(card);
    });
  }
}

// =======================
// DOM
// =======================
const inputProducto = document.getElementById("inputProducto");
const inputCategoria = document.getElementById("inputCategoria");
const btnAgregar = document.getElementById("btnAgregar");
const btnFavoritos = document.getElementById("btnFavoritos");
const btnTema = document.getElementById("btnTema");
const listaProductos = document.getElementById("listaProductos");
const mensajeError = document.getElementById("mensajeError");
const contador = document.getElementById("contador");

// Elementos de la biblioteca
const inputNombreProducto = document.getElementById("inputNombreProducto");
const inputMarca = document.getElementById("inputMarca");
const inputEstadoProducto = document.getElementById("inputEstadoProducto");
const inputCalificacion = document.getElementById("inputCalificacion");
const btnAgregarProductoNuevo = document.getElementById("btnAgregarProductoNuevo");
const mensajeErrorProducto = document.getElementById("mensajeErrorProducto");

// =======================
// Inicializar
// =======================
const coleccion = new ColeccionMaquillaje();
const biblioteca = new BibliotecaMaquillaje();

coleccion.render();
biblioteca.render();

// =======================
// Eventos - Colección Original
// =======================
if (btnAgregar) {
  btnAgregar.onclick = () => {
    const nombre = inputProducto.value.trim();
    const categoria = inputCategoria.value;

    if (nombre === "") {
      mensajeError.textContent = "⚠️ Escribe un producto";
      return;
    }

    mensajeError.textContent = "";
    coleccion.agregar(nombre, categoria);
    inputProducto.value = "";
  };
}

if (btnFavoritos) {
  btnFavoritos.onclick = () => coleccion.render(true);
}

if (btnTema) {
  btnTema.onclick = () => {
    document.body.classList.toggle("dark");
  };
}

// =======================
// Eventos - Biblioteca Nueva
// =======================
if (btnAgregarProductoNuevo) {
  btnAgregarProductoNuevo.onclick = () => {
    const nombre = inputNombreProducto.value.trim();
    const marca = inputMarca.value.trim();
    const estado = inputEstadoProducto.value;
    const calificacion = inputCalificacion.value ? parseFloat(inputCalificacion.value) : null;

    if (nombre === "" || marca === "") {
      mensajeErrorProducto.textContent = "⚠️ El nombre y la marca son obligatorios";
      return;
    }

    if (calificacion !== null && (calificacion < 0 || calificacion > 10)) {
      mensajeErrorProducto.textContent = "⚠️ La calificación debe estar entre 0 y 10";
      return;
    }

    mensajeErrorProducto.textContent = "";
    biblioteca.agregar(nombre, marca, estado, calificacion);
    
    // Limpiar formulario
    inputNombreProducto.value = "";
    inputMarca.value = "";
    inputEstadoProducto.value = "Sin usar";
    inputCalificacion.value = "";
  };
}

// =======================
// Contador
// =======================
function actualizarContador() {
  if (!contador) return;
  const total = coleccion.productos.length;
  const fav = coleccion.productos.filter(p => p.destacado).length;
  contador.textContent = `Tienes ${total} productos, ${fav} favoritos 💖`;
}

// =======================
// Toast
// =======================
function mostrarToast(mensaje) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = mensaje;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

// =======================
// Mensajes de Éxito
// =======================
function mostrarMensajeExito(mensaje) {
  const mensajeExito = document.getElementById("mensajeExitoAgregar");
  if (!mensajeExito) return;
  mensajeExito.textContent = `✓ ${mensaje}`;
  mensajeExito.classList.add("show");
  setTimeout(() => {
    mensajeExito.classList.remove("show");
  }, 3000);
}

function mostrarMensajeExitoProducto() {
  const mensajeExito = document.getElementById("mensajeExitoProducto");
  if (!mensajeExito) return;
  mensajeExito.classList.add("show");
  setTimeout(() => {
    mensajeExito.classList.remove("show");
  }, 3000);
}

// =======================
// VALIDACIÓN CONTACTO
// =======================
const formulario = document.querySelector("#contacto form");

if (formulario) {
  formulario.addEventListener("submit", e => {
    e.preventDefault();

    let valido = true;
    formulario.querySelectorAll("input, textarea").forEach(campo => {
      if (!campo.checkValidity()) {
        campo.classList.add("campo-error");
        valido = false;
      } else {
        campo.classList.remove("campo-error");
      }
    });

    if (valido) {
      alert("Mensaje enviado correctamente 💌");
      formulario.reset();
    }
  });
}

// =======================
// Animación redes
// =======================
document.querySelectorAll("footer img").forEach(img => {
  img.addEventListener("mouseenter", () => {
    img.style.transform = "translateY(-8px) scale(1.1)";
  });
  img.addEventListener("mouseleave", () => {
    img.style.transform = "translateY(0) scale(1)";
  });
});
