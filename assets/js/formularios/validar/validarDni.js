/**
 * @file validarDni.js
 * Regla de validación de un DNI o NIE español.
 *
 * Este archivo solo dice QUÉ es un valor correcto: tiene una sola función,
 * que devuelve el mensaje de error o "" si el valor es correcto.
 * No sabe nada del id ni de la clase del campo: qué campos se validan con
 * esta función lo decide la tabla VALIDACIONES de inscripcion.js.
 *
 * Recibe el campo entero (no solo su valor) para que todas las funciones
 * de validación se llamen igual desde la tabla: validacion.validar(campo).
 *
 * Es un módulo (se carga con type="module" o con import): funciona siempre
 * en modo estricto, así que no hace falta escribir "use strict".
 */

import { leer, estaVacio, PATRON_DNI, letraDelDni } from "./utils.js";

/**
 * Valida un DNI (8 dígitos + letra) o un NIE (X, Y o Z + 7 dígitos + letra).
 *
 * Comprueba, en este orden:
 * 1. que no esté vacío (solo si el campo es obligatorio);
 * 2. que tenga el formato correcto (se admiten minúsculas: se pasan a mayúsculas);
 * 3. que la letra sea la que corresponde al número (número % 23).
 *
 * El campo no se modifica: la conversión a mayúsculas solo se hace dentro de la función.
 *
 * @param {HTMLInputElement} campo - Campo del formulario. Solo se usan su valor (campo.value)
 *   y su atributo required (campo.required).
 * @returns {string} El mensaje del primer error, o "" si el campo es correcto.
 * @example
 * // campo.value = "12345678z"
 * validarDni(campo); // ""
 * // campo.value = "12345678A"
 * validarDni(campo); // "la letra no coincide con el número"
 */
export function validarDni(campo) {
    const texto = leer(campo).toUpperCase();

    if (estaVacio(texto)) {
        return campo.required ? "campo obligatorio" : "";
    }

    if (!PATRON_DNI.test(texto)) {
        return "formato no válido (ejemplos: 12345678Z o X1234567L)";
    }

    if (texto.slice(-1) !== letraDelDni(texto)) {
        return "la letra no coincide con el número";
    }

    return "";
}
