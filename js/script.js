/* COMERCIAL SOL - PANEL EMPRESARIAL */
/* JavaScript, jQuery, eventos y gráficos */

$(document).ready(function () {

    "use strict";

    // 1. Datos empresariales simulados

    const meses = [
        "Enero", "Febrero", "Marzo",
        "Abril", "Mayo", "Junio"
    ];

    const ventas = [
        110000, 125000, 140000,
        150000, 164444, 185000
    ];

    const productos = [
        "Cuadernos", "Bolígrafos",
        "Carpetas", "Calculadoras", "Mochilas"
    ];

    const existencias = [350, 400, 200, 25, 275];

    const empleados = [
        "Ana García", "Carlos López",
        "María Pérez", "José Martínez"
    ];

    const rendimiento = [96, 92, 95, 93];

    const moneda = new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN"
    });

    const graficos = {};

    const reducirMovimiento = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const duracion = reducirMovimiento ? 0 : 500;

    // 2. Fecha y hora del sistema

    function actualizarFechaHora() {
        const ahora = new Date();

        $("#fechaHora").text(
            ahora.toLocaleDateString("es-MX", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }) + " | " +
            ahora.toLocaleTimeString("es-MX")
        );
    }

    actualizarFechaHora();
    setInterval(actualizarFechaHora, 1000);

    // 3. Evento CLICK y efecto fadeIn

    $(".menu").on("click", function () {

        const vista = $(this).data("vista");

        $(".menu").removeClass("activo");
        $(this).addClass("activo");

        $(".menu").removeAttr("aria-current");
        $(this).attr("aria-current", "page");

        $(".vista").stop(true, true).hide();

        $("#" + vista).fadeIn(duracion, function () {
            cargarGraficos(vista);
        });
    });

    $(".menu.activo").attr("aria-current", "page");

    // 4. Evento CLICK y efecto slideToggle

    $("#btnDetalles").on("click", function () {

        $("#detalles").stop(true, true)
            .slideToggle(duracion, function () {

                const visible = $(this).is(":visible");

                $("#btnDetalles").text(
                    visible
                    ? "Ocultar información adicional"
                    : "Mostrar información adicional"
                );

                $("#btnDetalles").attr(
                    "aria-expanded", visible
                );
            });
    });

    // 5. Evento HOVER con jQuery

    $(".tarjeta").hover(

        function () {
            $(this).addClass("resaltado");
        },

        function () {
            $(this).removeClass("resaltado");
        }
    );

    // 6. Búsqueda de productos

    function filtrarProductos() {

        const busqueda = $("#buscarProducto")
            .val().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

        let encontrados = 0;

        $("#tablaInventario tbody tr").each(function () {

            const producto = $(this)
                .find("td").first()
                .text().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

            const coincide = producto.includes(busqueda);

            $(this).toggle(coincide);

            if (coincide) {
                encontrados++;
            }
        });

        $("#resultadoBusqueda").text(
            "Productos encontrados: " + encontrados
        );
    }

    // Evento KEYUP

    $("#buscarProducto").on("keyup", function () {
        filtrarProductos();
    });

    // Compatibilidad con dispositivos móviles

    $("#buscarProducto").on("input", function () {
        filtrarProductos();
    });

    // 7. Evento KEYDOWN

    $(document).on("keydown", function (evento) {

        if (evento.key === "Escape") {

            if ($("#inventario").is(":visible")) {
                $("#buscarProducto").val("");
                filtrarProductos();
            }

            if ($("#detalles").is(":visible")) {

                $("#detalles").stop(true, true)
                    .slideUp(duracion);

                $("#btnDetalles")
                    .text("Mostrar información adicional")
                    .attr("aria-expanded", "false");
            }

            $("#detalleVenta").text(
                "Selecciona una barra para consultar sus detalles."
            );
        }
    });

    // 8. Función para crear gráficos

    function crearGrafico(id, configuracion) {

        if (typeof Chart === "undefined") {
            console.error("Chart.js no está disponible.");
            return;
        }

        if (graficos[id]) {
            graficos[id].resize();
            return;
        }

        const lienzo = document.getElementById(id);

        if (lienzo) {
            graficos[id] = new Chart(
                lienzo, configuracion
            );
        }
    }

    // 9. Gráfico general de ventas

    function graficoResumen() {

        crearGrafico("graficoResumen", {

            type: "line",

            data: {
                labels: meses,

                datasets: [{
                    label: "Ventas mensuales (MXN)",
                    data: ventas,
                    borderColor: "#2563a6",
                    backgroundColor: "rgba(37,99,166,0.15)",
                    fill: true,
                    tension: 0.3,
                    pointRadius: 5,
                    pointHoverRadius: 9
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                animation: {
                    duration: reducirMovimiento ? 0 : 1200
                },

                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function (valor) {
                                return moneda.format(valor);
                            }
                        }
                    }
                },

                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function (contexto) {
                                return moneda.format(
                                    contexto.raw
                                );
                            }
                        }
                    }
                }
            }
        });
    }

    // 10. Gráfico interactivo de ventas

    function graficoVentas() {

        crearGrafico("graficoVentas", {

            type: "bar",

            data: {
                labels: meses,

                datasets: [{
                    label: "Ingresos mensuales (MXN)",
                    data: ventas,
                    backgroundColor: "#2563a6",
                    hoverBackgroundColor: "#f5b942",
                    borderRadius: 6
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                animation: {
                    duration: reducirMovimiento ? 0 : 1000
                },

                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function (valor) {
                                return moneda.format(valor);
                            }
                        }
                    }
                },

                // Evento CLICK sobre las barras

                onClick: function (evento, elementos) {

                    if (elementos.length > 0) {

                        const indice = elementos[0].index;

                        $("#detalleVenta").text(
                            meses[indice] +
                            ": ingresos registrados de " +
                            moneda.format(ventas[indice])
                        );
                    }
                },

                // Evento HOVER sobre las barras

                onHover: function (evento, elementos) {

                    if (evento.native &&
                        evento.native.target) {

                        evento.native.target.style.cursor =
                            elementos.length
                            ? "pointer"
                            : "default";
                    }
                },

                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function (contexto) {
                                return moneda.format(
                                    contexto.raw
                                );
                            }
                        }
                    }
                }
            }
        });
    }

    // 11. Gráfico de inventario

    function graficoInventario() {

        crearGrafico("graficoInventario", {

            type: "doughnut",

            data: {
                labels: productos,

                datasets: [{
                    label: "Unidades disponibles",
                    data: existencias,

                    backgroundColor: [
                        "#2563a6",
                        "#16834b",
                        "#f5b942",
                        "#c0392b",
                        "#7895b2"
                    ],

                    borderWidth: 2,
                    hoverOffset: 12
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                animation: {
                    duration: reducirMovimiento ? 0 : 1000
                },

                plugins: {
                    legend: {
                        position: "bottom"
                    },

                    tooltip: {
                        callbacks: {
                            label: function (contexto) {
                                return contexto.label +
                                    ": " + contexto.raw +
                                    " unidades";
                            }
                        }
                    }
                }
            }
        });
    }

    // 12. Gráfico de rendimiento laboral

    function graficoEmpleados() {

        crearGrafico("graficoEmpleados", {

            type: "bar",

            data: {
                labels: empleados,

                datasets: [{
                    label: "Rendimiento (%)",
                    data: rendimiento,
                    backgroundColor: "#16834b",
                    hoverBackgroundColor: "#f5b942",
                    borderRadius: 6
                }]
            },

            options: {
                indexAxis: "y",
                responsive: true,
                maintainAspectRatio: false,

                animation: {
                    duration: reducirMovimiento ? 0 : 1000
                },

                scales: {
                    x: {
                        beginAtZero: true,
                        max: 100,

                        ticks: {
                            callback: function (valor) {
                                return valor + "%";
                            }
                        }
                    }
                },

                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function (contexto) {
                                return "Rendimiento: " +
                                    contexto.raw + "%";
                            }
                        }
                    }
                }
            }
        });
    }

    // 13. Carga de gráficos según el módulo

    function cargarGraficos(vista) {

        switch (vista) {

            case "inicio":
                graficoResumen();
                break;

            case "ventas":
                graficoVentas();
                break;

            case "inventario":
                graficoInventario();
                filtrarProductos();
                break;

            case "empleados":
                graficoEmpleados();
                break;
        }
    }

    // 14. Animación inicial del panel

    $(".indicadores").hide().fadeIn(duracion);

    cargarGraficos("inicio");

    console.log(
        "Panel empresarial Comercial Sol iniciado correctamente."
    );

});
