// assets/js/formularios/inscripcion-completo.js
// Validación del formulario #form-inscripcion.
// Cada campo se valida según las clases "validar-*" que tiene en el HTML
// y cada error se muestra junto a su campo (en un <span class="error">).
// Además, el <output id="errores"> (opcional) lleva un resumen: "Hay 3 errores...".

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// ============================================================
// 1. VALIDADORES
// Cada uno recibe el elemento y devuelve "" (correcto) o el error.
// El error NO lleva el nombre del campo: se lo añade el resumen.
// Se asocian a la clase del HTML: class="validar-dni" -> VALIDADORES["validar-dni"]
// ============================================================
const LETRAS_DNI = "TRWAGMYFPDXBNJZSQVHLCKE";

const VALIDADORES = {
    // Nombre y apellidos. Los límites se leen de minlength/maxlength del HTML
    "validar-texto": (el) => {
        const texto = el.value.trim();
        const min = el.minLength > 0 ? el.minLength : 1;
        const max = el.maxLength >= 0 ? el.maxLength : 1000;
        if (texto.length < min || texto.length > max) {
            return `debe tener entre ${min} y ${max} caracteres`;
        }
        // \p{L} = cualquier letra de cualquier idioma (con la bandera u)
        if (!/^[\p{L}'’ -]+$/u.test(texto)) {
            return "solo puede tener letras, espacios, guiones y apóstrofos";
        }
        return "";
    },

    // DNI (8 cifras + letra) o NIE (X/Y/Z + 7 cifras + letra)
    "validar-dni": (el) => {
        const dni = el.value.trim().toUpperCase();
        if (!/^([0-9]{8}|[XYZ][0-9]{7})[A-Z]$/.test(dni)) {
            return "formato no válido (ej.: 12345678Z o X1234567L)";
        }
        // En el NIE, X, Y, Z se cambian por 0, 1, 2 para calcular la letra
        const numero = dni.slice(0, -1).replace("X", "0").replace("Y", "1").replace("Z", "2");
        if (dni.slice(-1) !== LETRAS_DNI[Number(numero) % 23]) {
            return "la letra no coincide con el número";
        }
        return "";
    },

    // <input type="date"> da "aaaa-mm-dd"
    "validar-nacimiento": (el) => {
        const [anio, mes, dia] = el.value.split("-").map(Number);
        const hoy = new Date();
        if (new Date(anio, mes - 1, dia) > hoy) return "no puede ser una fecha futura";

        let edad = hoy.getFullYear() - anio;
        const aunNoCumple = hoy.getMonth() + 1 < mes || (hoy.getMonth() + 1 === mes && hoy.getDate() < dia);
        if (aunNoCumple) edad--;

        if (edad < 16) return "debes tener al menos 16 años";
        if (edad > 100) return "revisa la fecha";
        return "";
    },

    "validar-telefono": (el) => {
        return /^[6-9]\d{8}$/.test(el.value.trim()) ? "" : "debe tener 9 cifras y empezar por 6, 7, 8 o 9";
    },

    "validar-email": (el) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()) ? "" : "no es válido (ej.: nombre@dominio.es)";
    },

    // Compara con el campo cuyo id está en data-igual="..."
    "validar-igual": (el) => {
        const otro = $("#" + el.dataset.igual);
        if (!otro) return "";
        const iguales = el.type === "email" ? el.value.trim().toLowerCase() === otro.value.trim().toLowerCase() : el.value === otro.value;
        return iguales ? "" : `no coincide con "${etiquetaDe(otro)}"`;
    },

    // Los dos primeros dígitos del código postal son el número de provincia
    "validar-cp": (el) => {
        const cp = el.value.trim();
        if (!/^\d{5}$/.test(cp)) return "debe tener 5 cifras";
        const prefijo = cp.slice(0, 2);
        if (prefijo < "01" || prefijo > "52") return "código postal inexistente";
        const provincia = $("#provincia")?.value ?? "";
        if (provincia !== "" && prefijo !== provincia) return "no corresponde con la provincia seleccionada";
        return "";
    },

    "validar-password": (el) => {
        const texto = el.value;
        if (texto.length < 8) return "debe tener al menos 8 caracteres";
        if (!/[a-z]/.test(texto)) return "debe incluir al menos una minúscula";
        if (!/[A-Z]/.test(texto)) return "debe incluir al menos una mayúscula";
        if (!/\d/.test(texto)) return "debe incluir al menos un número";
        return "";
    },

    // dd/mm/aaaa, que exista y que no sea anterior a hoy
    "validar-fecha-futura": (el) => {
        const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(el.value.trim());
        if (!partes) return "usa el formato dd/mm/aaaa";

        const dia = Number(partes[1]);
        const mes = Number(partes[2]);
        const anio = Number(partes[3]);

        // JavaScript "corrige" las fechas imposibles (31/02 -> 03/03): si cambia, no existía
        const fecha = new Date(anio, mes - 1, dia);
        const existe = fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
        if (!existe) return "esa fecha no existe";

        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        return fecha < hoy ? "no puede ser anterior a hoy" : "";
    },

    // Estos dos se ponen en el <fieldset> que agrupa los radios / las casillas
    "validar-radio": (el) => (el.querySelector("input:checked") ? "" : "selecciona una opción"),
    "validar-casillas": (el) => (el.querySelector("input:checked") ? "" : "elige al menos una opción"),

    "validar-modalidad": (el) => {
        if (el.value === "3") {
            const nivel = $('input[name="nivel"]:checked');
            if (!nivel || nivel.value === "0") return "la teleformación requiere nivel intermedio o avanzado";
        }
        return "";
    },

    "validar-otros": (el) => (el.value.trim().length < 2 ? "escribe al menos 2 caracteres" : ""),

    "validar-maximo": (el) => (el.value.length > el.maxLength ? `máximo ${el.maxLength} caracteres` : ""),

    "validar-marcado": (el) => (el.checked ? "" : "debes marcarlo"),

    // "validar-select" no necesita validador: ya lo cubre el atributo required (ver errorDe)
};

// ============================================================
// 2. DECIDIR EL ERROR DE UN ELEMENTO
// ============================================================
function errorDe(el) {
    // Si está dentro de algo oculto (el cuadro de "Otros"), no se valida
    if (el.closest("[hidden]")) return "";

    // Campos de texto, selects y textarea: comprobar si está vacío
    const esCasilla = el.type === "checkbox" || el.type === "radio";
    if ("value" in el && !esCasilla) {
        const vacio = el.type === "password" ? el.value === "" : el.value.trim() === "";
        if (vacio) {
            if (!el.required) return ""; // opcional y vacío: correcto
            return el.tagName === "SELECT" ? "selecciona una opción" : "es obligatorio";
        }
    }

    // Después, los validadores que correspondan a sus clases (el primer error gana)
    for (const clase of el.classList) {
        const validador = VALIDADORES[clase];
        if (validador) {
            const error = validador(el);
            if (error !== "") return error;
        }
    }
    return "";
}

// ============================================================
// 3. ESTADO Y RESULTADOS
// ============================================================
const ELEMENTOS = [...$$('[class*="validar-"]')]; // en el orden de la página
const resumen = $("#errores");
const errores = new Map(); // elemento -> mensaje de error actual
const tocados = new Set(); // elementos que el usuario ya ha visitado

// Un <fieldset> de radios/casillas se marca a través de los inputs que contiene
const controlesDe = (el) => (el.matches("fieldset") ? el.querySelectorAll("input") : [el]);
const primerControl = (el) => (el.matches("fieldset") ? el.querySelector("input") : el);

// Texto para nombrar el campo en el resumen: su <label> (o <legend>) sin paréntesis ni ¿?
function etiquetaDe(el) {
    const rotulo = el.matches("fieldset") ? el.querySelector("legend") : $(`label[for="${el.id}"]`);
    return (rotulo?.textContent ?? el.id)
        .replace(/\(.*?\)/g, "")
        .replace(/[¿?]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

// Cada elemento tiene su propio mensaje de error, junto a él (elemento -> <span>)
const SALIDAS = new Map();

// Usa el <span id="error-xxx"> si ya existe en el HTML; si no, lo crea junto al campo
function crearSalidas() {
    for (const el of ELEMENTOS) {
        if (el.id === "") continue;
        let salida = $("#error-" + el.id);

        if (!salida) {
            salida = document.createElement("span");
            salida.className = "error";
            salida.id = "error-" + el.id;
            salida.setAttribute("aria-live", "polite"); // el lector de pantalla anuncia los cambios

            if (el.matches("fieldset")) {
                el.append(salida); // al final del grupo de radios / casillas
            } else if (el.type === "checkbox") {
                ($(`label[for="${el.id}"]`) ?? el).after(salida); // tras su etiqueta
            } else {
                el.after(salida); // justo debajo del campo
            }
        }

        // Enlaza el error con el campo: se leerá al entrar en él
        const descripcion = (el.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean);
        if (!descripcion.includes(salida.id)) {
            el.setAttribute("aria-describedby", [...descripcion, salida.id].join(" "));
        }
        SALIDAS.set(el, salida);
    }
}

// Escribe (o borra) el error junto al campo y lo marca como inválido
function mostrarError(el, error) {
    const salida = SALIDAS.get(el);
    if (salida) salida.textContent = error === "" ? "" : error[0].toUpperCase() + error.slice(1);

    if (error !== "") {
        errores.set(el, error);
        controlesDe(el).forEach((c) => c.setAttribute("aria-invalid", "true"));
    } else {
        errores.delete(el);
        controlesDe(el).forEach((c) => c.removeAttribute("aria-invalid"));
    }
}

// Valida UN elemento y muestra su error. Devuelve true si es correcto.
function validarElemento(el) {
    tocados.add(el);
    const error = errorDe(el);
    mostrarError(el, error);
    return error === "";
}

// Resumen corto en el <output id="errores"> (opcional): "Hay 3 errores..."
function actualizarResumen() {
    if (!resumen) return;
    const n = errores.size;
    if (n === 0) resumen.textContent = "";
    else if (n === 1) resumen.textContent = "Hay 1 error en el formulario. Corrígelo para poder enviarlo.";
    else resumen.textContent = `Hay ${n} errores en el formulario. Corrígelos para poder enviarlo.`;
}

// Campos que hay que revisar de nuevo cuando cambia este
const DEPENDEN = { nivel: ["modalidad"], provincia: ["cp"] };

function revalidar(el) {
    validarElemento(el);

    const dependientes = [
        ...(DEPENDEN[el.id] ?? []).map((id) => $("#" + id)),
        ...$$(`[data-igual="${el.id}"]`), // p. ej. email -> email2
    ];
    for (const otro of dependientes) {
        if (otro && tocados.has(otro)) validarElemento(otro); // solo si ya lo había visitado
    }
    if (resumen?.textContent) actualizarResumen(); // si el resumen ya se mostró, mantenerlo al día
}

// ============================================================
// 4. COMPORTAMIENTOS ESPECIALES
// ============================================================

// Muestra "¿Dónde lo has conocido?" solo si elige "Otros" (valor 5) y lo hace obligatorio
function actualizarReferenciasOtros() {
    const grupo = $("#grupo-referencias-otros");
    const campo = $("#referencias-otros");
    const select = $("#referencias");
    if (!grupo || !campo || !select) return;

    const esOtros = select.value === "5";
    grupo.hidden = !esOtros;
    campo.required = esOtros;

    if (!esOtros) {
        campo.value = "";
        mostrarError(campo, ""); // borra su mensaje y su aria-invalid
        tocados.delete(campo);
        if (resumen?.textContent) actualizarResumen();
    }
}

function actualizarContador() {
    const textarea = $("#comentarios");
    const contador = $("#contador-comentarios");
    if (textarea && contador) contador.textContent = `${textarea.value.length} / ${textarea.maxLength}`;
}

// Avisa en la consola (F12) de lo que falta en el HTML, para no buscarlo a ciegas
function comprobarHtml() {
    if (!$("#form-inscripcion")) console.warn("Falta el formulario #form-inscripcion");
    for (const el of ELEMENTOS) {
        if (el.id === "") console.warn("Un elemento con clase validar-* no tiene id:", el);
        if (el.dataset.igual && !$("#" + el.dataset.igual)) {
            console.warn(`#${el.id} compara con #${el.dataset.igual}, que no existe`);
        }
    }
}

// ============================================================
// 5. CONECTAR CON LOS EVENTOS
// ============================================================
function prepararFormulario() {
    comprobarHtml();
    const formulario = $("#form-inscripcion");
    if (!formulario) return;

    crearSalidas(); // un mensaje de error junto a cada campo

    // Validar cada campo cuando el usuario termina con él
    for (const el of ELEMENTOS) {
        const evento = el.matches("select, fieldset, input[type=checkbox], input[type=date]") ? "change" : "blur";
        el.addEventListener(evento, () => revalidar(el));
    }

    $("#referencias")?.addEventListener("change", actualizarReferenciasOtros);
    $("#comentarios")?.addEventListener("input", actualizarContador);

    // DNI siempre en mayúsculas al salir del campo
    $("#dni")?.addEventListener("blur", (e) => {
        e.target.value = e.target.value.trim().toUpperCase();
    });

    // Al enviar: se cancela SIEMPRE y solo se envía a mano si todo es correcto.
    // Así, aunque algo fallara en el script, el formulario nunca se envía sin validar.
    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();

        for (const el of ELEMENTOS) validarElemento(el); // todos, para ver todos los errores
        actualizarResumen();

        if (errores.size > 0) {
            // Lleva el cursor al primer campo con error (su mensaje se lee por aria-describedby)
            const primero = ELEMENTOS.find((el) => errores.has(el));
            primerControl(primero)?.focus();
            return;
        }

        formulario.submit(); // no vuelve a lanzar el evento "submit"
    });

    // Al borrar: "reset" salta ANTES de vaciar los campos, por eso el setTimeout
    formulario.addEventListener("reset", () => {
        tocados.clear();
        ELEMENTOS.forEach((el) => mostrarError(el, "")); // borra todos los mensajes
        setTimeout(() => {
            actualizarReferenciasOtros();
            actualizarContador();
            actualizarResumen();
        }, 0);
    });
}

prepararFormulario();
