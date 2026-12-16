import { estaVacio } from "./utils.js";

export function validarCasillas(campo) {
    const esObligatorio = required in campo.dataset;
    const casillas = campo.querySelectorAll('input[type=["checkbox"]:checked').length;

    if (esObligatorio && casillas === 0) {
        return "marca al menos una opción";
    }

    return "";
}
