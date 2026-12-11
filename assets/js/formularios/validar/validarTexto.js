/**
 * @file validarTexto.js
 * Regla de validación de un texto de tipo nombre o apellidos.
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

import { leer, estaVacio, longitudCorrecta, calcularMinimo, calcularMaximo, crearMensajeLongitud, PATRON_CARACTERES_NOMBRE, PATRON_EMPIEZA_POR_LETRA, PATRON_TERMINA_EN_LETRA, PATRON_SEPARADORES_SEGUIDOS, PATRON_LETRA_TRIPLE } from "./utils.js";

/**
 * Valida un texto de tipo nombre o apellidos.
 *
 * Los límites de longitud se leen de los atributos minlength y maxlength del HTML.
 * Si el atributo no existe, campo.minLength y campo.maxLength valen -1;
 * en ese caso se usa 0 como mínimo e Infinity como máximo.
 *
 * Comprueba, en este orden:
 * 1. que no esté vacío;
 * 2. que la longitud esté entre minlength y maxlength;
 * 3. que solo tenga letras, espacios, guiones y apóstrofos.
 *
 * @param {HTMLInputElement} campo - Campo del formulario. Se usan su valor (campo.value)
 *   y sus atributos minlength y maxlength (campo.minLength, campo.maxLength).
 * @returns {string} El mensaje del primer error, o "" si el campo es correcto.
 * @example
 * // <input id="nombre" minlength="2" maxlength="50">
 * // campo.value = "   ana "
 * validarTexto(campo); // ""
 * // campo.value = "Ana3"
 * validarTexto(campo); // "solo puede tener letras, espacios, guiones y apóstrofos"
 */
export function validarTexto(campo) {
    const texto = leer(campo).normalize("NFC");
    const minimo = calcularMinimo(campo);
    const maximo = calcularMaximo(campo);

    if (campo.required && estaVacio(texto)) {
        return "campo obligatorio";
    }

    if (!longitudCorrecta(texto, minimo, maximo)) {
        return crearMensajeLongitud(minimo, maximo);
    }

    if (!PATRON_CARACTERES_NOMBRE.test(texto)) {
        return "solo puede tener letras del alfabeto latino, espacios, guiones y apóstrofos";
    }

    if (!PATRON_EMPIEZA_POR_LETRA.test(texto)) {
        return "debe empezar por una letra";
    }

    if (!PATRON_TERMINA_EN_LETRA.test(texto)) {
        return "debe terminar en una letra";
    }

    if (PATRON_SEPARADORES_SEGUIDOS.test(texto)) {
        return "no puede tener dos espacios, guiones o apóstrofos seguidos";
    }

    if (PATRON_LETRA_TRIPLE.test(texto)) {
        return "no puede repetir la misma letra tres veces seguidas";
    }

    return "";
}
