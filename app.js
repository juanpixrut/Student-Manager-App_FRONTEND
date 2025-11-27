const API_URL = "http://localhost:8080/api/estudiantes";

let editando = false;
let editId = null;

// ELEMENTOS
const tabla = document.getElementById("tabla-estudiantes");
const modal = document.getElementById("modal");
const tituloModal = document.getElementById("modal-titulo");

const inputNombre = document.getElementById("modal-nombre");
const inputEdad = document.getElementById("modal-edad");

const buscador = document.getElementById("buscador");

// --- MOSTRAR MODAL ---
document.getElementById("btn-agregar").onclick = () => {
    editando = false;
    tituloModal.textContent = "Nuevo Estudiante";
    inputNombre.value = "";
    inputEdad.value = "";
    modal.classList.remove("hidden");
};

document.getElementById("modal-cancelar").onclick = () => {
    modal.classList.add("hidden");
};

// --- GUARDAR ---
document.getElementById("modal-guardar").onclick = async () => {
    const nombre = inputNombre.value.trim();
    const edad = Number(inputEdad.value);

    if (!nombre || !edad) {
        alert("Faltan datos");
        return;
    }

    const body = { nombre, edad };

    if (editando) {
        await fetch(`${API_URL}/${editId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
    } else {
        await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
    }

    modal.classList.add("hidden");
    cargarEstudiantes();
};

// --- BORRAR ---
async function borrar(id) {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    cargarEstudiantes();
}

// --- EDITAR ---
function editar(est) {
    editando = true;
    editId = est.id;
    tituloModal.textContent = "Editar Estudiante";

    inputNombre.value = est.nombre;
    inputEdad.value = est.edad;

    modal.classList.remove("hidden");
}

// --- LISTAR ---
async function cargarEstudiantes() {
    const res = await fetch(API_URL);
    const data = await res.json();

    // BUSCADOR
    const filtro = buscador.value.toLowerCase();
    const filtrados = data.filter(e => e.nombre.toLowerCase().includes(filtro));

    tabla.innerHTML = "";
    filtrados.forEach(est => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${est.id}</td>
            <td>${est.nombre}</td>
            <td>${est.edad}</td>
            <td>
                <button onclick='editar(${JSON.stringify(est)})'>Editar</button>
                <button onclick='borrar(${est.id})' style="background:red">Borrar</button>
            </td>
        `;
        tabla.appendChild(row);
    });

    // DASHBOARD
    document.getElementById("total-estudiantes").textContent = data.length;

    const promedio =
        data.length > 0 ? (data.reduce((a, b) => a + b.edad, 0) / data.length).toFixed(1) : 0;

    document.getElementById("promedio-edad").textContent = promedio;
}

// --- BUSCADOR ---
buscador.oninput = cargarEstudiantes;

// INICIO
cargarEstudiantes();
