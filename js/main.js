
// =========================================================================
// 1. BASE DE DATOS COMPARTIDA EN MEMORIA LOCAL (LocalStorage)
// =========================================================================
let productos = JSON.parse(localStorage.getItem("productos")) || [];
let categorias = JSON.parse(localStorage.getItem("categorias")) || ["bebidas", "galletitas"];

// Variables globales para retener los estados de filtrado en el buscador
let filtroTexto = "";
let filtroCategoria = "";

// Función centralizada para respaldar la lista de artículos
function GuardarProductos() {
    localStorage.setItem("productos", JSON.stringify(productos));
}

// =========================================================================
// 2. DETECTOR ENRUTADOR: Identifica en qué página web está el usuario
// =========================================================================
document.addEventListener("DOMContentLoaded", () => {
    // Escenario A: Si en la pantalla actual existe la tabla, inicia la lógica del index
    if (document.getElementById("tabla-productos")) {
        inicializarPaginaTabla();
    }
    
    // Escenario B: Si en la pantalla actual existe el formulario, inicia la carga de productos
    if (document.querySelector(".formproducto")) {
        inicializarPaginaFormulario();
    }
});

// =========================================================================
// 3. MÓDULO PARA INDEX.HTML (TABLA, RESUMEN MATEMÁTICO Y BUSCADOR)
// =========================================================================
function inicializarPaginaTabla() {
    const inputBuscar = document.querySelector(".fitro-container input");
    const selectFiltroCategoria = document.querySelector(".fitro-container select");
    const btnBuscar = document.querySelector(".fitro-container button");

    // Sincroniza el menú desplegable del buscador con las categorías creadas por el usuario
    function cargarCategoriasEnBuscador() {
        if (!selectFiltroCategoria) return;
        
        selectFiltroCategoria.innerHTML = '<option value="">Todas las categorias</option>';
        
        categorias.forEach(cat => {
            const opcion = document.createElement("option");
            opcion.value = cat.toLowerCase();
            opcion.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
            selectFiltroCategoria.appendChild(opcion);
        });
    }

    // Ejecuciones obligatorias al abrir la pantalla principal
    cargarCategoriasEnBuscador();
    cargarTabla();

    // Escuchador: Filtra la tabla letra por letra mientras escribes
    if (inputBuscar) {
        inputBuscar.addEventListener("input", (e) => {
            filtroTexto = e.target.value;
            cargarTabla();
        });
    }

    // Escuchador: Filtra la tabla al seleccionar una categoría del buscador
    if (selectFiltroCategoria) {
        selectFiltroCategoria.addEventListener("change", (e) => {
            filtroCategoria = e.target.value;
            cargarTabla();
        });
    }

    // Escuchador: Previene comportamientos extraños si pulsan el botón Buscar
    if (btnBuscar) {
        btnBuscar.addEventListener("click", (e) => {
            e.preventDefault();
            cargarTabla();
        });
    }
}

// Procesa el filtrado de datos y dibuja las filas en el cuerpo de la tabla
function cargarTabla(){
    const tabla = document.getElementById("tabla-productos");
    if(!tabla) return;
    tabla.innerHTML = "";
    
    let stockTotal = 0;
    let gananciaTotal = 0;
    let valorMercaderiaCompra = 0; 

    // Filtramos el array base según el texto y categoría seleccionados en el header
    const productosFiltrados = productos.filter((producto, index) => {
        const coincideTexto = producto.nombre.toLowerCase().includes(filtroTexto.toLowerCase());
        const coincideCategoria = filtroCategoria === "" || 
                                  filtroCategoria === "todas las categorias" || 
                                  producto.categoria.toLowerCase() === filtroCategoria.toLowerCase();
        
        // Adjuntamos temporalmente el índice real para que las acciones alteren la fila correcta
        producto.indiceOriginal = index; 
        return coincideTexto && coincideCategoria;
    });

    // Inyectamos las filas que superaron el filtro
    productosFiltrados.forEach((producto) => {
        const ganancia = (producto.venta - producto.compra) * producto.stock;
        stockTotal += producto.stock;
        gananciaTotal += ganancia;
        valorMercaderiaCompra += (producto.compra * producto.stock);

        tabla.innerHTML += `<tr>
                            <td>${producto.nombre}</td>
                            <td>${producto.stock}</td>
                            <td>$${producto.compra}</td>
                            <td>$${producto.venta}</td>
                            <td>$${ganancia}</td>
                            <td>
                                <button class="editar" data-id="${producto.indiceOriginal}">Editar</button>
                                <button class="eliminar" data-id="${producto.indiceOriginal}">Eliminar</button>
                            </td>
                            </tr>`;
    });
    
    actualizarResumen(stockTotal, gananciaTotal, valorMercaderiaCompra, productosFiltrados.length);
}

// Transmite los totales numéricos actualizados hacia las tarjetas de resumen
function actualizarResumen(stockTotal, gananciaTotal, valorMercaderiaCompra, cantidadFiltrados){
    const totalProductos = document.getElementById("total_productos"); 
    const stock = document.getElementById("stock-total");
    const valorInventario = document.getElementById("valor-inventario"); 
    const ganancia = document.getElementById("ganancia-total");
    
    if(totalProductos) totalProductos.textContent = cantidadFiltrados; 
    if(stock) stock.textContent = stockTotal; 
    if(valorInventario) valorInventario.textContent = "$" + valorMercaderiaCompra;
    if(ganancia) ganancia.textContent = "$" + gananciaTotal;
}

// =========================================================================
// 4. MÓDULO PARA NUEVOPRODUCTO.HTML (FORMULARIO DE CARGA Y NUEVA CATEGORÍA)
// =========================================================================
function inicializarPaginaFormulario() {
    const formulario = document.querySelector(".formproducto");
    const selectCategoria = document.getElementById("categoria");
    const btnNuevaCategoria = document.getElementById("btn-nueva-categoria"); 
    const inputCompra = document.getElementById("compra");
    const inputVenta = document.getElementById("venta");
    const txtGanancia = document.getElementById("ganancia");

    // Construye las opciones del menú desplegable de categorías en el formulario
    function cargarOpcionesCategorias() {
        if (!selectCategoria) return;
        selectCategoria.innerHTML = '<option value="">seleccionar categoria</option>';
        categorias.forEach(cat => {
            const opcion = document.createElement("option");
            opcion.value = cat.toLowerCase(); 
            opcion.textContent = cat.charAt(0).toUpperCase() + cat.slice(1); 
            selectCategoria.appendChild(opcion);
        });
    }

    // Calcula el margen de rentabilidad dinámicamente y altera el color de alerta
    if (inputCompra && inputVenta && txtGanancia) {
        function calcularGananciaEnVivo() {
            const precioCompra = Number(inputCompra.value) || 0;
            const precioVenta = Number(inputVenta.value) || 0;
            const resultadoGanancia = precioVenta - precioCompra;
            
            txtGanancia.textContent = `Ganancia por unidad : $${resultadoGanancia}`;
            txtGanancia.style.color = resultadoGanancia > 0 ? "#2e7d32" : resultadoGanancia < 0 ? "red" : "#333";
        }
        inputCompra.addEventListener("input", calcularGananciaEnVivo);
        inputVenta.addEventListener("input", calcularGananciaEnVivo);
    }

    // Lógica interactiva con SweetAlert2 para registrar una categoría inédita
    if (btnNuevaCategoria) {
        btnNuevaCategoria.addEventListener("click", (e) => {
            e.preventDefault(); 
            
            Swal.fire({
                title: 'Crear Nueva Categoría',
                input: 'text',
                inputPlaceholder: 'Ej: Almacén, Limpieza, Lácteos...',
                showCancelButton: true,
                confirmButtonColor: '#2e7d32',
                cancelButtonColor: '#d33',
                confirmButtonText: 'Añadir',
                cancelButtonText: 'Cancelar'
            }).then((result) => {
                if (result.isConfirmed && result.value) {
                    const nuevaCat = result.value.trim().toLowerCase();

                    if (categorias.includes(nuevaCat)) {
                        Swal.fire("Error", "Esta categoría ya existe", "error");
                    } else {
                        categorias.push(nuevaCat);
                        localStorage.setItem("categorias", JSON.stringify(categorias));
                        cargarOpcionesCategorias();
                        selectCategoria.value = nuevaCat; // Deja la nueva categoría seleccionada
                        Swal.fire("¡Creada!", `Categoría "${result.value}" añadida.`, "success");
                    }
                }
            });
        });
    }

    // Captura los datos ingresados y guarda el nuevo objeto en la base de datos
       // CAPTURA LOS DATOS INGRESADOS Y GUARDA EL NUEVO OBJETO EN LA BASE DE DATOS
    if (formulario) {
        formulario.addEventListener("submit", (e) => {
            e.preventDefault();
            const nombre = document.getElementById("nombre").value;
            const categoria = selectCategoria.value;
            const stock = Number(document.getElementById("stock").value);
            const compra = Number(document.getElementById("compra").value);
            const venta = Number(document.getElementById("venta").value);

            // Valida si falta la categoría y frena la ejecución
            if (!categoria) {
                Swal.fire("Atención", "Por favor, selecciona una categoría", "warning");
                return; // Corta la función para que no agregue el producto vacío
            }

            // Si los datos están bien, se crea el objeto y se guarda
            const nuevoProducto = { nombre, categoria, stock, compra, venta };
            productos.push(nuevoProducto);
            GuardarProductos();
            
            Swal.fire({
                icon: "success",
                title: "Producto agregado",
                timer: 1500,
                showConfirmButton: false
            });

            formulario.reset();
            if (txtGanancia) txtGanancia.textContent = "Ganancia por unidad : $0";
        }); // Cierra correctamente el addEventListener
    } // Cierra correctamente el if (formulario)

    cargarOpcionesCategorias();

}

// =========================================================================
// 5. DELEGACIÓN DE EVENTOS GLOBAL (BOTONES DINÁMICOS EDITAR Y ELIMINAR)
// =========================================================================
document.addEventListener("click", (e) => {
    
    // EVENTO ACCIÓN ELIMINAR
    if (e.target.classList.contains("eliminar")){
        const id = e.target.dataset.id;
        Swal.fire({
            title: '¿Eliminar producto?',
            text: "Esta acción no se puede deshacer",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#2e7d32',
            confirmButtonText: 'Sí, borrar'
        }).then((result) => {
            if (result.isConfirmed) {
                productos.splice(id, 1);
                GuardarProductos();
                cargarTabla();
                Swal.fire("Eliminado", "Producto eliminado con éxito", "success");
            }
        });
    }

    // EVENTO ACCIÓN EDITAR (Abre formulario flotante con SweetAlert2)
    if (e.target.classList.contains("editar")){
        const id = e.target.dataset.id;
        const producto = productos[id];

        // CORREGIDO: Añadidas las comillas invertidas (`) que faltaban para envolver el HTML flotante
        Swal.fire({
            title: 'Modificar Producto',
            html: `
                <label style="display:block; text-align:left; font-weight:bold;">Nombre:</label>
                <input id="edit-nombre" class="swal2-input" value="${producto.nombre}" style="width:80%; margin-bottom:10px;">
                <label style="display:block; text-align:left; font-weight:bold;">Stock:</label>
                <input id="edit-stock" type="number" class="swal2-input" value="${producto.stock}" style="width:80%; margin-bottom:10px;">
                <label style="display:block; text-align:left; font-weight:bold;">P. Compra:</label>
                <input id="edit-compra" type="number" class="swal2-input" value="${producto.compra}" style="width:80%; margin-bottom:10px;">
                <label style="display:block; text-align:left; font-weight:bold;">P. Venta:</label>
                <input id="edit-venta" type="number" class="swal2-input" value="${producto.venta}" style="width:80%;">
            `,
            showCancelButton: true,
            confirmButtonColor: '#2e7d32',
            confirmButtonText: 'Guardar Cambios',
            preConfirm: () => {
                return {
                    nombre: document.getElementById('edit-nombre').value,
                    stock: Number(document.getElementById('edit-stock').value),
                    compra: Number(document.getElementById('edit-compra').value),
                    venta: Number(document.getElementById('edit-venta').value),
                    categoria: producto.categoria 
                }
            }
        }).then((result) => {
            if (result.isConfirmed) {
                productos[id] = result.value;
                GuardarProductos();
                cargarTabla();
                Swal.fire("Actualizado", "El producto fue modificado", "success");
            }
        });
    }
});
