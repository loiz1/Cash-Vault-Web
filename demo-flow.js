/* Voice · demostración del recorrido de un pedido.
   Once pasos narrados: el cliente escribe, el agente responde y toma el pedido,
   el sistema consolida, el cliente confirma, los proveedores despachan y el
   pedido sale a la ruta. Todo ocurre en el navegador, sin enviar datos. */
(function () {
    'use strict';

    var doc = document;

    function $(sel) { return doc.querySelector(sel); }
    function el(tag, cls, text) {
        var n = doc.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined && text !== null) n.textContent = text;
        return n;
    }
    function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
    function money(n) { return '$' + n.toLocaleString('es-CO'); }
    function celda(texto, num) { return { t: texto, num: !!num }; }

    /* ---------------- datos de ejemplo ---------------- */

    var D = {
        cliente: 'Ana Restrepo',
        lineas: [
            { p: 'Tomate', c: 3, u: 'kg', v: 2400 },
            { p: 'Cebolla', c: 2, u: 'kg', v: 1800 },
            { p: 'Banano', c: 5, u: 'kg', v: 1200 },
            { p: 'Papa', c: 4, u: 'kg', v: 1600 }
        ],
        proveedores: [
            { n: 'Finca La Esperanza', oc: 'OC-214', idx: [0, 2], llegada: '2:00 p. m.' },
            { n: 'Distribuidora El Campo', oc: 'OC-215', idx: [1, 3], llegada: '1:30 p. m.' }
        ],
        rutas: [
            { z: 'Zona centro', hora: '3:30 p. m.', paradas: ['Panadería La Espiga', 'Restaurante El Rincón'] },
            { z: 'Zona norte', hora: '4:30 p. m.', paradas: ['Casa de la Fruta', 'Hotel El Mirador'] }
        ],
        periodo: 'Semana del 7 al 13 de diciembre'
    };

    function totalLinea(l) { return l.c * l.v; }
    function totalProv(p) { return p.idx.reduce(function (acc, i) { return acc + totalLinea(D.lineas[i]); }, 0); }
    function totalPedido() { return D.lineas.reduce(function (acc, l) { return acc + totalLinea(l); }, 0); }
    function kilos() { return D.lineas.reduce(function (acc, l) { return acc + l.c; }, 0); }
    function itemsProv(p) { return p.idx.map(function (i) { return D.lineas[i].p + ' ' + D.lineas[i].c + ' ' + D.lineas[i].u; }).join(' · '); }

    /* ---------------- piezas de interfaz ---------------- */

    function tabla(cabeceras, filas, pie) {
        var t = el('table', 'df-table');
        var thead = el('thead');
        var trh = el('tr');
        cabeceras.forEach(function (h) { trh.appendChild(el('th', null, h)); });
        thead.appendChild(trh);
        t.appendChild(thead);

        var tbody = el('tbody');
        filas.forEach(function (fila, i) {
            var tr = el('tr', 'df-row');
            tr.style.setProperty('--i', i);
            fila.forEach(function (c) { tr.appendChild(el('td', c.num ? 'num' : null, c.t)); });
            tbody.appendChild(tr);
        });
        t.appendChild(tbody);

        if (pie) {
            var tfoot = el('tfoot');
            var tr = el('tr', 'df-row');
            tr.style.setProperty('--i', filas.length);
            pie.forEach(function (c) { tr.appendChild(el('td', c.num ? 'num' : null, c.t)); });
            tfoot.appendChild(tr);
            t.appendChild(tfoot);
        }
        return t;
    }

    function enTabla(node) {
        var wrap = el('div', 'df-scroll');
        wrap.appendChild(node);
        return wrap;
    }

    function listaDatos(pares) {
        var dl = el('dl');
        pares.forEach(function (p) {
            var fila = el('div', 'df-kv');
            fila.appendChild(el('dt', null, p[0]));
            var dd = el('dd');
            if (p[1] instanceof Node) { dd.appendChild(p[1]); } else { dd.textContent = p[1]; }
            fila.appendChild(dd);
            dl.appendChild(fila);
        });
        return dl;
    }

    function insignia(texto, clase) { return el('span', 'df-tag ' + clase, texto); }

    function mensaje(clase, texto, etiqueta) {
        var b = el('div', 'df-msg ' + clase);
        b.appendChild(doc.createTextNode(texto));
        if (etiqueta) b.appendChild(el('small', null, etiqueta));
        return b;
    }

    function panel(modulo, titulo, cuerpo) {
        var p = el('div', 'df-panel');
        var head = el('div', 'df-panel-head');
        head.appendChild(el('h3', null, titulo));
        head.appendChild(el('span', 'df-module', modulo));
        p.appendChild(head);
        var body = el('div', 'df-panel-body');
        cuerpo.forEach(function (n) { body.appendChild(n); });
        p.appendChild(body);
        return p;
    }

    /* ---------------- contenido de cada paso ---------------- */

    function panelBandejaEntrada() {
        var lista = el('div');
        var primero = el('div', 'df-thread is-new');
        primero.appendChild(el('span', 'df-face', 'AR'));
        var main = el('div', 'df-thread-main');
        main.appendChild(el('strong', null, 'Ana Restrepo'));
        main.appendChild(el('small', null, 'WhatsApp · ahora'));
        var tags = el('div', 'df-tags');
        tags.appendChild(insignia('Pedido', 'tag-pedido'));
        main.appendChild(tags);
        primero.appendChild(main);
        lista.appendChild(primero);

        [
            ['CM', 'Carlos Mejía', 'WhatsApp · ayer', 'Consulta', 'tag-consulta'],
            ['PE', 'Panadería La Espiga', 'WhatsApp · lunes', 'Confirmación', 'tag-confirmacion']
        ].forEach(function (h) {
            var fila = el('div', 'df-thread');
            fila.appendChild(el('span', 'df-face', h[0]));
            var m = el('div', 'df-thread-main');
            m.appendChild(el('strong', null, h[1]));
            m.appendChild(el('small', null, h[2]));
            var tg = el('div', 'df-tags');
            tg.appendChild(insignia(h[3], h[4]));
            m.appendChild(tg);
            fila.appendChild(m);
            lista.appendChild(fila);
        });

        var nota = el('p', 'df-note-line');
        nota.appendChild(el('b', null, 'Bandeja. '));
        nota.appendChild(doc.createTextNode('El mensaje entra clasificado y con el historial del cliente a la vista.'));
        return [lista, nota];
    }

    function panelAgenteToma() {
        var nota = el('p', 'df-note-line');
        nota.appendChild(el('b', null, 'Agente. '));
        nota.appendChild(doc.createTextNode('El pedido queda abierto y con un número de seguimiento.'));
        return [
            listaDatos([
                ['Pedido', '#1042'],
                ['Cliente', 'Ana Restrepo'],
                ['Canal', 'WhatsApp'],
                ['Estado', 'En curso'],
                ['Atendido por', 'Agente de Voice']
            ]),
            nota
        ];
    }

    function panelPedido() {
        var tags = el('div', 'df-tags');
        tags.appendChild(insignia('Clasificación: pedido', 'tag-pedido'));
        tags.appendChild(insignia('Unidad canónica: kg', 'tag-agente'));

        var filas = D.lineas.map(function (l) {
            return [celda(l.p), celda(l.c + ' ' + l.u, true), celda(money(l.v), true), celda(money(totalLinea(l)), true)];
        });
        var t = tabla(['Producto', 'Cantidad', 'Precio', 'Total'], filas, [celda('Total del pedido'), celda(''), celda(''), celda(money(totalPedido()), true)]);

        var nota = el('p', 'df-note-line');
        nota.appendChild(el('b', null, 'Pedidos y catálogo. '));
        nota.appendChild(doc.createTextNode('Cuatro líneas con su unidad y su precio, listas para consolidar.'));
        return [tags, enTabla(t), nota];
    }

    function panelConsolidado() {
        var filas = D.lineas.map(function (l) {
            return [celda(l.p), celda(l.c + ' ' + l.u, true), celda(money(l.v), true), celda(money(totalLinea(l)), true)];
        });
        var t = tabla(['Producto', 'Cantidad', 'Precio de compra', 'Total'], filas);

        var aPagar = el('p', 'df-note-line');
        aPagar.appendChild(el('b', null, 'A pagar: '));
        D.proveedores.forEach(function (p, i) {
            if (i) aPagar.appendChild(doc.createTextNode(' · '));
            aPagar.appendChild(doc.createTextNode(p.n + ' ' + money(totalProv(p))));
        });

        var nota = el('p', 'df-note-line');
        nota.appendChild(el('b', null, 'Consolidado. '));
        nota.appendChild(doc.createTextNode('Todo lo pedido, agrupado por producto y con el precio de compra del día. Total del día: ' + money(totalPedido()) + '.'));
        return [enTabla(t), aPagar, nota];
    }

    function panelPropuesta() {
        var nota = el('p', 'df-note-line');
        nota.appendChild(el('b', null, 'Agente. '));
        nota.appendChild(doc.createTextNode('El cliente recibe el consolidado por el mismo chat y responde confirmando.'));
        return [
            listaDatos([
                ['Propuesta', 'C-1042'],
                ['Pedido', '#1042'],
                ['Líneas', '4 productos, ' + kilos() + ' kg'],
                ['Total', money(totalPedido())],
                ['Estado', 'Esperando confirmación']
            ]),
            nota
        ];
    }

    function panelConfirmacion() {
        var nota = el('p', 'df-note-line');
        nota.appendChild(el('b', null, 'Bandeja. '));
        nota.appendChild(doc.createTextNode('El pedido queda bloqueado para despachar y ninguna línea cambia sin el visto bueno del cliente.'));
        return [
            listaDatos([
                ['Respuesta del cliente', 'Confirmo'],
                ['Pedido', '#1042'],
                ['Estado', 'Confirmado'],
                ['Hora', '11:42 a. m.']
            ]),
            nota
        ];
    }

    function panelSolicitudProveedor() {
        var cajas = el('div');
        D.proveedores.forEach(function (p) {
            var caja = el('div', 'df-order df-row');
            var top = el('div', 'df-order-top');
            top.appendChild(el('strong', null, p.oc + ' · ' + p.n));
            top.appendChild(el('span', 'df-state st-enviado', 'Enviado'));
            caja.appendChild(top);
            caja.appendChild(el('p', 'df-order-items', itemsProv(p) + ' · ' + money(totalProv(p))));
            cajas.appendChild(caja);

            var enviado = mensaje('in', 'Buenos días. Le envío el pedido #1042: ' + itemsProv(p).toLowerCase() + '. Total ' + money(totalProv(p)) + '. ¿Lo despachan hoy?', 'Agente de Voice');
            cajas.appendChild(enviado);
        });

        var nota = el('p', 'df-note-line');
        nota.appendChild(el('b', null, 'Proveedores. '));
        nota.appendChild(doc.createTextNode('Una orden de compra por proveedor, enviada por el mismo canal.'));
        return [cajas, nota];
    }

    function panelProveedorConfirma() {
        var cajas = el('div');
        D.proveedores.forEach(function (p) {
            var caja = el('div', 'df-order df-row');
            var top = el('div', 'df-order-top');
            top.appendChild(el('strong', null, p.oc + ' · ' + p.n));
            top.appendChild(el('span', 'df-state st-recibido', 'Recibido'));
            caja.appendChild(top);
            caja.appendChild(el('p', 'df-order-items', itemsProv(p) + ' · ' + money(totalProv(p)) + ' · llega hoy ' + p.llegada));
            cajas.appendChild(caja);

            var recibido = mensaje('agent', 'Buenos días. El pedido ' + p.oc + ' salió en el transportador y llega hoy a las ' + p.llegada + '.', p.n);
            cajas.appendChild(recibido);
        });

        var nota = el('p', 'df-note-line');
        nota.appendChild(el('b', null, 'Proveedores. '));
        nota.appendChild(doc.createTextNode('El transportador queda asignado en cada orden de compra y la mercancía se recibe.'));
        return [cajas, nota];
    }

    function panelMercanciaRecibida() {
        var filas = D.lineas.map(function (l) {
            return [celda(l.p), celda(l.c + ' ' + l.u, true), celda(l.c + ' ' + l.u, true), celda('0 ' + l.u, true)];
        });
        var t = tabla(['Producto', 'Pedido', 'Recibido', 'Diferencia'], filas, [celda('Total'), celda(kilos() + ' kg', true), celda(kilos() + ' kg', true), celda('0 kg', true)]);

        var nota = el('p', 'df-note-line');
        nota.appendChild(el('b', null, 'Consolidado. '));
        nota.appendChild(doc.createTextNode('Lo recibido se compara con lo pedido y queda reunido en ' + kilos() + ' kg, listos para despachar en dos zonas.'));
        return [enTabla(t), nota];
    }

    function panelRutas() {
        var cajas = el('div');
        D.rutas.forEach(function (r) {
            var caja = el('div', 'df-zone df-row');
            var head = el('div', 'df-zone-head');
            head.appendChild(el('strong', null, r.z));
            head.appendChild(el('span', null, r.hora + ' · moto'));
            caja.appendChild(head);
            var ol = el('ol', 'df-stops');
            r.paradas.forEach(function (p) { ol.appendChild(el('li', null, p)); });
            caja.appendChild(ol);
            cajas.appendChild(caja);
        });

        var nota = el('p', 'df-note-line');
        nota.appendChild(el('b', null, 'Rutas. '));
        nota.appendChild(doc.createTextNode('El reparto sale con el orden de paradas y la hora de entrega.'));
        return [cajas, nota];
    }

    function panelPagos() {
        var filas = D.proveedores.map(function (p, i) {
            return [celda(p.n), celda(D.periodo), celda(money(totalProv(p)), true), celda(i === 0 ? 'Pagado' : 'Programado')];
        });
        var t = tabla(['Beneficiario', 'Período', 'Monto', 'Estado'], filas, [celda('Total del día'), celda(''), celda(money(totalPedido()), true), celda('')]);

        var nota = el('p', 'df-note-line');
        nota.appendChild(el('b', null, 'Pagos. '));
        nota.appendChild(doc.createTextNode('Cada proveedor queda con su pago y su estado, y el día queda conciliado.'));
        return [enTabla(t), nota];
    }

    /* ---------------- guion del recorrido ---------------- */

    var PASOS = [
        {
            modulo: 'Bandeja',
            titulo: 'Llega el pedido por WhatsApp',
            espera: 2200,
            chat: [{ clase: 'out', texto: 'Buenos días, quiero 3 kg de tomate, 2 kg de cebolla, 5 kg de banano y 4 kg de papa para entrega hoy en la tarde.', etiqueta: 'Cliente' }],
            panel: panelBandejaEntrada
        },
        {
            modulo: 'Agente',
            titulo: 'El agente responde y toma el pedido',
            espera: 2400,
            chat: [{ clase: 'agent', texto: 'Buenos días, Ana. Tomo su pedido #1042. Le confirmo el consolidado en un momento.', etiqueta: 'Agente de Voice' }],
            panel: panelAgenteToma
        },
        {
            modulo: 'Pedidos y catálogo',
            titulo: 'Clasifica el pedido y arma las líneas',
            espera: 2600,
            chat: [{ clase: 'agent', texto: 'Pedido #1042 registrado: cuatro líneas y un total de $23.200.', etiqueta: 'Agente de Voice' }],
            panel: panelPedido
        },
        {
            modulo: 'Consolidado',
            titulo: 'Genera el consolidado del día',
            espera: 2600,
            chat: [],
            panel: panelConsolidado
        },
        {
            modulo: 'Agente',
            titulo: 'Envía el consolidado al cliente',
            espera: 2600,
            chat: [{ clase: 'agent', texto: 'Buenos días, Ana. Este es el consolidado del pedido #1042: tomate 3 kg, cebolla 2 kg, banano 5 kg y papa 4 kg. Total $23.200. ¿Me confirma para despachar?', etiqueta: 'Agente de Voice' }],
            panel: panelPropuesta
        },
        {
            modulo: 'Bandeja',
            titulo: 'El cliente confirma',
            espera: 2200,
            chat: [{ clase: 'out', texto: 'Confirmo.', etiqueta: 'Cliente' }],
            panel: panelConfirmacion
        },
        {
            modulo: 'Proveedores',
            titulo: 'El agente envía la solicitud al proveedor',
            espera: 2800,
            chat: [],
            panel: panelSolicitudProveedor
        },
        {
            modulo: 'Proveedores',
            titulo: 'El proveedor confirma con el transportador',
            espera: 2800,
            chat: [],
            panel: panelProveedorConfirma
        },
        {
            modulo: 'Consolidado',
            titulo: 'Se consolida la mercancía recibida',
            espera: 2600,
            chat: [],
            panel: panelMercanciaRecibida
        },
        {
            modulo: 'Rutas',
            titulo: 'Se envía el pedido al cliente',
            espera: 2800,
            chat: [{ clase: 'agent', texto: 'Buenos días, Ana. Su pedido salió en el transportador y llega hoy a las 4:30 p. m.', etiqueta: 'Agente de Voice' }],
            panel: panelRutas
        },
        {
            modulo: 'Pagos',
            titulo: 'Cierre: pago a proveedores',
            espera: 2600,
            chat: [{ clase: 'agent', texto: 'Buenos días, Ana. El pedido se entregó. Gracias por su compra.', etiqueta: 'Agente de Voice' }],
            panel: panelPagos
        }
    ];

    /* ---------------- motor del recorrido ---------------- */

    var timers = [];
    var corrida = 0;

    function luego(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function limpiarTimers() { timers.forEach(clearTimeout); timers = []; }

    function pintarProgreso(indice) {
        var total = PASOS.length;
        $('#dfStepLabel').textContent = 'Paso ' + (indice + 1) + ' de ' + total;
        $('#dfModuleLabel').textContent = PASOS[indice].modulo;
        $('#dfProgressFill').style.width = (((indice + 1) / total) * 100) + '%';

        var items = $('#dfStepper').children;
        for (var i = 0; i < items.length; i++) {
            items[i].classList.remove('is-on');
            items[i].classList.remove('is-done');
            if (i < indice) items[i].classList.add('is-done');
            if (i === indice) items[i].classList.add('is-on');
        }
    }

    function aplicarPaso(paso, indice) {
        var msgs = $('#dfMsgs');
        (paso.chat || []).forEach(function (m) {
            msgs.appendChild(mensaje(m.clase, m.texto, m.etiqueta));
        });
        msgs.scrollTop = msgs.scrollHeight;

        var stage = $('#dfStage');
        clear(stage);
        stage.appendChild(panel(paso.modulo, paso.titulo, paso.panel()));

        pintarProgreso(indice);
    }

    function armarStepper() {
        var ol = $('#dfStepper');
        clear(ol);
        PASOS.forEach(function (p, i) {
            var li = el('li');
            li.appendChild(el('i', null, String(i + 1)));
            li.appendChild(el('span', null, p.modulo));
            ol.appendChild(li);
        });
    }

    function reiniciar() {
        limpiarTimers();
        corrida++;
        clear($('#dfMsgs'));
        clear($('#dfStage'));
        pintarProgreso(0);
    }

    function correr() {
        reiniciar();
        var id = corrida;
        var t = 350;
        PASOS.forEach(function (paso, i) {
            if (i === 0) {
                t = 350;
            } else {
                t += paso.espera;
            }
            (function (paso, i, t) {
                luego(t, function () {
                    if (id !== corrida) return;
                    aplicarPaso(paso, i);
                });
            })(paso, i, t);
        });
    }

    function saltarAlFinal() {
        limpiarTimers();
        corrida++;
        var msgs = $('#dfMsgs');
        clear(msgs);
        PASOS.forEach(function (paso, i) {
            (paso.chat || []).forEach(function (m) {
                msgs.appendChild(mensaje(m.clase, m.texto, m.etiqueta));
            });
        });
        msgs.scrollTop = msgs.scrollHeight;
        var stage = $('#dfStage');
        clear(stage);
        var ultimo = PASOS[PASOS.length - 1];
        stage.appendChild(panel(ultimo.modulo, ultimo.titulo, ultimo.panel()));
        pintarProgreso(PASOS.length - 1);
    }

    /* ---------------- arranque ---------------- */

    function iniciar() {
        armarStepper();
        pintarProgreso(0);
        $('#dfRestart').addEventListener('click', function () { correr(); });
        $('#dfSkip').addEventListener('click', function () { saltarAlFinal(); });
        correr();
    }

    if (doc.readyState === 'loading') {
        doc.addEventListener('DOMContentLoaded', iniciar);
    } else {
        iniciar();
    }
})();
