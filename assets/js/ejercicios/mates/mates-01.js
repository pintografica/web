import { multiplicar, potencia, PI } from "../comun/calculos.js";

function calcularAreaCirculo() {
    let radio = Number(document.querySelector("#radioCirculo").value);
    let message = "El area de un círculo de radio " + radio + " es ";
    let resultado = 0;

    resultado = potencia(radio, 2);
    resultado = multiplicar(PI, resultado);

    message += resultado.toFixed(2);

    document.querySelector("#mates-01").textContent = message;
}

function pedirRadioCirculo() {
    let formulario = document.querySelector("#formCirculo");

    formulario.addEventListener("submit", (evento) => {
        // evita que el formulario recargue la página
        evento.preventDefault();
        calcularAreaCirculo();
    });

    formulario.addEventListener("reset", () => {
        document.querySelector("#mates-01").textContent = "";
    });
}

export function iniciar() {
    pedirRadioCirculo();
}
