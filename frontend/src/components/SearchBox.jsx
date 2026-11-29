/**
 * @file SearchBox.jsx
 * @description Buscador principal del flujo de consulta: rubro (catálogo cargado
 * en el backend) y lugar (texto libre), como campos separados, con dictado por
 * voz (Web Speech API y respaldo local con faster-whisper).
 * @author Equipo Frontend - SGI TECBA
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { RUBROS_CATALOGO } from '../data/rubrosCatalogo';
import { obtenerRubros, transcribirVoz } from '../services/api';
import { parsearDictado, vozDisponible } from '../services/voz';

/** Catálogo completo para que el buscador no quede limitado a la semilla local. */
const RUBROS_RESPALDO = RUBROS_CATALOGO;

/** Combina el catálogo del backend con el respaldo sin repetir nombres. */
function combinarRubros(lista) {
    const delBackend = Array.isArray(lista) ? lista : [];
    return [...new Set([...RUBROS_RESPALDO, ...delBackend])];
}

/** Rubros frecuentes con nombre y ayuda en lenguaje cotidiano. */
const RUBROS_AMIGABLES = [
    {
        palabras: [/\bcafeter/, /\bcafe\b/, /\bconfiter/, /\brestaurante/, /\bbar\b/],
        titulo: 'Cafetería, bar o restaurante',
        ayuda: 'Para locales que sirven café, bebidas y comidas al público.',
        ejemplos: 'ej.: café, bar, confitería, restaurante',
    },
    {
        palabras: [/\bpizzer/, /\bpizza\b/, /\bempanad/],
        titulo: 'Pizzería o comida rápida',
        ayuda: 'Elaboración y venta de pizzas, empanadas y comidas para llevar.',
        ejemplos: 'ej.: pizza, empanadas, comida rápida',
    },
    {
        palabras: [/\bpanader/, /\bpanific/],
        titulo: 'Panadería',
        ayuda: 'Elaboración y venta de pan, facturas y productos de panadería.',
        ejemplos: 'ej.: panadería, panificadora',
    },
    {
        palabras: [/\bpeluquer/, /\bsalon de belleza/],
        titulo: 'Peluquería o salón de belleza',
        ayuda: 'Servicios de corte, peinado, manicura y estética.',
        ejemplos: 'ej.: peluquería, manicura, estética',
    },
    {
        palabras: [/\btaxi/, /\bremis/, /\btaximetro/],
        titulo: 'Taxi o remís',
        ayuda: 'Servicio de transporte de pasajeros en automóvil.',
        ejemplos: 'ej.: taxi, remís, agencia de taxímetros',
    },
    {
        palabras: [/\balimentacion en general/, /\bgastronom/],
        titulo: 'Gastronomía y alimentación',
        ayuda: 'Actividades vinculadas a la preparación y venta de alimentos.',
        ejemplos: 'ej.: gastronomía, alimentación general',
    },
];

const CONECTORES = new Set([
    'de', 'del', 'la', 'el', 'los', 'las', 'y', 'o', 'u', 'en', 'a', 'por',
    'para', 'con', 'sin', 'segun', 'sobre', 'como', 'mas',
]);

/** Duración máxima de la grabación de respaldo. */
const MAX_GRABACION_MS = 15000;

function normalizar(texto) {
    return (texto || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

/** Clave sin tilde ni puntuación, para agrupar variantes del mismo rubro. */
function claveRubro(rubro) {
    return normalizar(rubro).replace(/[^a-z0-9]+/g, ' ').trim();
}

/** Los nombres oficiales suelen venir en mayúsculas: los deja en lectura natural. */
function tituloLegible(rubro) {
    const texto = (rubro || '').trim().replace(/[.,;:]+$/, '');
    if (!texto || /[a-z]/.test(texto)) return texto;

    return texto
        .toLowerCase()
        .split(/(\s+|[/-])/)
        .map((parte) => {
            if (!parte || /^[\s/-]+$/.test(parte) || /^\d/.test(parte)) return parte;
            if (CONECTORES.has(normalizar(parte))) return parte;
            if (parte.length <= 3 && /^[a-z]+$/.test(parte)) return parte.toUpperCase();
            return parte.charAt(0).toUpperCase() + parte.slice(1);
        })
        .join('');
}

function datosAmigables(rubro) {
    const texto = normalizar(rubro);
    return RUBROS_AMIGABLES.find((grupo) => grupo.palabras.some((patron) => patron.test(texto)));
}

function etiquetaRubro(rubro) {
    return datosAmigables(rubro)?.titulo || tituloLegible(rubro);
}

function opcionesRubros(rubros) {
    const porClave = new Map();

    rubros.forEach((rubro) => {
        const clave = claveRubro(rubro);
        const amigable = datosAmigables(rubro);
        const existente = porClave.get(clave);

        if (existente) {
            existente.variantes.push(rubro);
            existente.buscable += ` ${normalizar(rubro)}`;
            return;
        }

        porClave.set(clave, {
            rubro,
            titulo: etiquetaRubro(rubro),
            ayuda: amigable?.ayuda || 'Requisitos y trámites específicos de esta actividad.',
            ejemplos: amigable?.ejemplos || '',
            variantes: [rubro],
            buscable: normalizar(
                [rubro, tituloLegible(rubro), amigable?.titulo, amigable?.ejemplos]
                    .filter(Boolean)
                    .join(' ')
            ),
            comun: clave,
        });
    });

    return [...porClave.values()].sort((a, b) =>
        a.titulo.localeCompare(b.titulo, 'es', { sensitivity: 'base' })
    );
}

export const SearchBox = ({ onSearch, isLoading = false }) => {
    const [rubro, setRubro] = useState('');
    const [textoRubro, setTextoRubro] = useState('');
    const [lugar, setLugar] = useState('');
    const [rubros, setRubros] = useState([]);
    const [cargandoRubros, setCargandoRubros] = useState(true);
    const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
    const [indiceSugerencia, setIndiceSugerencia] = useState(-1);
    const [mensajeRubro, setMensajeRubro] = useState('');
    const [estadoVoz, setEstadoVoz] = useState('inactivo');
    const [mensajeVoz, setMensajeVoz] = useState('');

    const contenedorRubroRef = useRef(null);
    const recognitionRef = useRef(null);
    const recorderRef = useRef(null);
    const streamRef = useRef(null);
    const temporizadorRef = useRef(null);
    const activoRef = useRef(false);

    useEffect(() => {
        const control = new AbortController();

        obtenerRubros({ signal: control.signal })
            .then((lista) => {
                if (control.signal.aborted) return;
                setRubros(combinarRubros(lista));
            })
            .catch(() => {
                if (control.signal.aborted) return;
                setRubros(RUBROS_RESPALDO);
            })
            .finally(() => {
                if (!control.signal.aborted) setCargandoRubros(false);
            });

        return () => control.abort();
    }, []);

    // Cierra la lista de sugerencias al tocar fuera, sin borrar lo escrito.
    useEffect(() => {
        const cerrarAlTocarFuera = (evento) => {
            if (contenedorRubroRef.current?.contains(evento.target)) return;
            setMostrarSugerencias(false);
            setIndiceSugerencia(-1);
        };

        document.addEventListener('mousedown', cerrarAlTocarFuera);
        return () => document.removeEventListener('mousedown', cerrarAlTocarFuera);
    }, []);

    const sugerencias = useMemo(() => {
        const opciones = opcionesRubros(rubros);
        const busqueda = normalizar(textoRubro.trim());
        if (!busqueda) return opciones;

        return opciones
            .filter((opcion) => opcion.buscable.includes(busqueda))
            .sort((a, b) => Number(b.comun.startsWith(busqueda)) - Number(a.comun.startsWith(busqueda)));
    }, [rubros, textoRubro]);

    const seleccionarRubro = (nombre) => {
        setRubro(nombre);
        setTextoRubro(etiquetaRubro(nombre));
        setMensajeRubro('');
        setMostrarSugerencias(false);
        setIndiceSugerencia(-1);
    };

    // Al desmontar, cortamos micrófono y grabación para no dejarlos prendidos.
    useEffect(() => () => {
        activoRef.current = false;
        try { recognitionRef.current?.abort(); } catch { /* ya detenido */ }
        try { recorderRef.current?.stop(); } catch { /* ya detenido */ }
        streamRef.current?.getTracks().forEach((pista) => pista.stop());
        clearTimeout(temporizadorRef.current);
    }, []);

    const limpiarRecursos = () => {
        clearTimeout(temporizadorRef.current);
        temporizadorRef.current = null;
        try {
            if (recorderRef.current && recorderRef.current.state !== 'inactive') {
                recorderRef.current.stop();
            }
        } catch { /* ya detenido */ }
        streamRef.current?.getTracks().forEach((pista) => pista.stop());
        streamRef.current = null;
        recorderRef.current = null;
    };

    const aplicarDictado = (texto, origen) => {
        const transcripcion = (texto || '').trim();
        if (!transcripcion) {
            setMensajeVoz('No se entendió el dictado. Probá otra vez o completá los campos a mano.');
            return;
        }

        const resultado = parsearDictado(transcripcion, rubros, rubro);
        if (resultado.rubro) {
            setRubro(resultado.rubro);
            setTextoRubro(etiquetaRubro(resultado.rubro));
        }
        if (resultado.lugar) setLugar(resultado.lugar);

        const fuente = origen === 'local' ? 'transcripción local' : 'navegador';
        setMensajeVoz(`Dictado por ${fuente}: “${transcripcion}”. Revisá los campos antes de Buscar.`);
    };

    /** Respaldo: grabar en el navegador y transcribir con el modelo local. */
    const iniciarConRespaldo = async (aviso = '') => {
        if (!activoRef.current) return;

        if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
            activoRef.current = false;
            setEstadoVoz('inactivo');
            setMensajeVoz(
                aviso
                    ? `${aviso} Tampoco hay grabación disponible: escribí los campos manualmente.`
                    : 'Tu navegador no permite dictado ni grabación. Escribí los campos manualmente.'
            );
            return;
        }

        setEstadoVoz('transcribiendo');
        setMensajeVoz(aviso || 'Grabando… hablá ahora (hasta 15 segundos).');

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (!activoRef.current) {
                stream.getTracks().forEach((pista) => pista.stop());
                return;
            }
            streamRef.current = stream;

            const tipo = typeof MediaRecorder.isTypeSupported === 'function'
                ? [
                    'audio/webm;codecs=opus',
                    'audio/webm',
                    'audio/ogg;codecs=opus',
                ].find((candidato) => MediaRecorder.isTypeSupported(candidato)) || ''
                : '';

            const recorder = new MediaRecorder(stream, tipo ? { mimeType: tipo } : undefined);
            recorderRef.current = recorder;
            const partes = [];

            const grabacion = new Promise((resolve, reject) => {
                recorder.ondataavailable = (evento) => {
                    if (evento.data?.size) partes.push(evento.data);
                };
                recorder.onstop = () => resolve(
                    new Blob(partes, { type: recorder.mimeType || tipo || 'audio/webm' })
                );
                recorder.onerror = (evento) => reject(evento.error || new Error('Falló la grabación'));
            });

            recorder.start();
            temporizadorRef.current = setTimeout(() => {
                if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
            }, MAX_GRABACION_MS);
            setMensajeVoz('Grabando… hablá ahora. Se detiene solo a los 15 s (o tocá Voz para terminar).');

            const audio = await grabacion;
            if (!activoRef.current || !audio.size) return;

            setMensajeVoz('Transcribiendo con el modelo local…');
            const respuesta = await transcribirVoz(audio);
            if (!activoRef.current) return;
            aplicarDictado(respuesta?.texto, 'local');
        } catch (error) {
            if (!activoRef.current) return;
            const sinPermiso = ['NotAllowedError', 'PermissionDeniedError'].includes(error?.name);
            setMensajeVoz(sinPermiso
                ? 'Permiso de micrófono denegado. Habilitalo en el navegador para usar la voz.'
                : `No se pudo transcribir: ${error?.message || 'error inesperado'}. Podés escribir los campos manualmente.`);
        } finally {
            limpiarRecursos();
            activoRef.current = false;
            setEstadoVoz('inactivo');
        }
    };

    /** Camino principal: Web Speech API con lang es-AR. */
    const iniciarConNavegador = () => {
        const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        let recognition;
        try {
            recognition = new Recognition();
        } catch {
            iniciarConRespaldo();
            return;
        }

        recognition.lang = 'es-AR';
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        let texto = '';

        recognition.onresult = (evento) => {
            let final = '';
            let interino = '';
            for (let i = evento.resultIndex; i < evento.results.length; i += 1) {
                const parte = evento.results[i][0]?.transcript || '';
                if (evento.results[i].isFinal) final += `${parte} `;
                else interino += parte;
            }
            if (final) texto += final;
            const mostrado = (texto + interino).trim();
            if (mostrado) setMensajeVoz(`Escuchando: “${mostrado}”`);
        };

        recognition.onerror = (evento) => {
            if (!activoRef.current) return;
            const error = evento?.error;
            if (['not-allowed', 'service-not-allowed'].includes(error)) {
                activoRef.current = false;
                recognitionRef.current = null;
                setEstadoVoz('inactivo');
                setMensajeVoz('Permiso de micrófono denegado. Habilitalo en el navegador para usar la voz.');
                return;
            }
            recognitionRef.current = null;
            iniciarConRespaldo(
                `Reconocimiento del navegador no disponible (${error || 'error'}). Usando transcripción local…`
            );
        };

        recognition.onend = () => {
            if (recognitionRef.current !== recognition || !activoRef.current) return;
            recognitionRef.current = null;
            if (texto.trim()) {
                aplicarDictado(texto, 'navegador');
                activoRef.current = false;
                setEstadoVoz('inactivo');
            } else {
                iniciarConRespaldo('No se oyó nada por el navegador. Usando transcripción local…');
            }
        };

        recognitionRef.current = recognition;
        setEstadoVoz('escuchando');
        setMensajeVoz('Escuchando… hablá natural, por ejemplo: “quiero abrir una cafetería en Lavalle 1345”.');

        try {
            recognition.start();
        } catch {
            recognitionRef.current = null;
            iniciarConRespaldo();
        }
    };

    const detenerDictado = () => {
        activoRef.current = false;
        try { recognitionRef.current?.stop(); } catch { /* ya detenido */ }
        recognitionRef.current = null;
        limpiarRecursos();
        setEstadoVoz('inactivo');
        setMensajeVoz('Dictado detenido. Revisá los campos y tocá Buscar cuando quieras.');
    };

    /** Permite recorrer y elegir rubros con el teclado. */
    const handleTeclasRubro = (evento) => {
        if (evento.key === 'Escape') {
            setMostrarSugerencias(false);
            setIndiceSugerencia(-1);
            return;
        }

        if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
            evento.preventDefault();
            if (!mostrarSugerencias) {
                setMostrarSugerencias(true);
                return;
            }
            const paso = evento.key === 'ArrowDown' ? 1 : -1;
            setIndiceSugerencia((actual) => {
                if (!sugerencias.length) return -1;
                if (actual === -1) return paso === 1 ? 0 : sugerencias.length - 1;
                return (actual + paso + sugerencias.length) % sugerencias.length;
            });
            return;
        }

        if (evento.key === 'Enter' && mostrarSugerencias && indiceSugerencia >= 0) {
            evento.preventDefault();
            seleccionarRubro(sugerencias[indiceSugerencia].rubro);
        }
    };

    /** Acepta la actividad escribida en lenguaje cotidiano (ej.: "pizza"). */
    const resolverRubro = () => {
        const escrito = normalizar(textoRubro.trim());
        if (!escrito) return '';
        if (rubro && escrito === normalizar(etiquetaRubro(rubro))) return rubro;

        const coincidencias = sugerencias.filter((opcion) => opcion.buscable.includes(escrito));
        const exacta = coincidencias.find((opcion) =>
            [opcion.rubro, opcion.titulo, ...opcion.variantes]
                .some((valor) => normalizar(valor) === escrito)
        );
        if (exacta) return exacta.rubro;

        // Si todas las coincidencias son la misma actividad amigable, tomamos la primera.
        const titulos = new Set(coincidencias.map((opcion) => normalizar(opcion.titulo)));
        return titulos.size === 1 ? coincidencias[0]?.rubro || '' : '';
    };

    /**
     * Simulación de búsqueda por voz (futura integración).
     */
    const handleVoiceSearch = () => {
        if (estadoVoz !== 'inactivo') {
            detenerDictado();
            return;
        }
        activoRef.current = true;
        setMensajeVoz('');
        if (vozDisponible()) iniciarConNavegador();
        else iniciarConRespaldo('El navegador no tiene reconocimiento de voz. Usando transcripción local…');
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!lugar.trim() || isLoading || cargandoRubros) return;

        const rubroElegido = resolverRubro();
        if (!rubroElegido) {
            setMensajeRubro('Elegí una actividad de la lista para poder buscar sus trámites.');
            setMostrarSugerencias(true);
            return;
        }

        seleccionarRubro(rubroElegido);
        onSearch({ rubro: rubroElegido, direccion: lugar.trim() });
    };

    const vozActiva = estadoVoz !== 'inactivo';
    const etiquetaVoz = estadoVoz === 'escuchando'
        ? 'Escuchando…'
        : estadoVoz === 'transcribiendo'
            ? 'Transcribiendo…'
            : 'Voz';

    const rubroResuelto = resolverRubro();
    const puedeBuscar = Boolean(lugar.trim() && (rubro || rubroResuelto));

    return (
        <div className="w-full max-w-6xl mx-auto py-12 px-4">
            <div className="text-center mb-10 space-y-4">
                <h2
                    className="text-3xl sm:text-4xl font-bold text-slate-800"
                    style={{ textShadow: '0 0 14px rgba(255,255,255,0.95), 0 0 5px rgba(255,255,255,0.9)' }}
                >
                    Sistema de Gestión Inteligente
                </h2>
                <p
                    className="text-base sm:text-lg font-semibold text-gcba-dark"
                    style={{ textShadow: '0 0 16px rgba(255,255,255,1), 0 0 5px rgba(255,255,255,1)' }}
                >
                    Los trámites que necesitás para realizar tu actividad, en un solo lugar.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="mx-auto max-w-6xl">
                {/* Barra unificada */}
                <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-3 shadow-lg sm:flex-row sm:items-end sm:gap-6 sm:px-6 sm:py-3">
                    {/* Rubro: buscador con sugerencias en lenguaje cotidiano */}
                    <div className="relative min-w-0 flex-1" ref={contenedorRubroRef}>
                        <span
                            id="label-buscador-rubro"
                            className="block text-xs font-bold uppercase tracking-wider text-slate-500"
                        >
                            ¿Qué actividad querés habilitar?
                        </span>
                        <div className={`mt-1.5 flex items-center rounded-xl border ${
                            mensajeRubro ? 'border-rose-300' : 'border-slate-200'
                        } bg-slate-50/70 px-3 transition-colors focus-within:border-gcba-secondary focus-within:ring-2 focus-within:ring-gcba-secondary/20`}>
                            <span className="mr-2 text-base text-gcba-secondary" aria-hidden="true">
                                🏷️
                            </span>
                            <input
                                id="buscador-rubro"
                                type="text"
                                role="combobox"
                                aria-labelledby="label-buscador-rubro"
                                aria-expanded={mostrarSugerencias}
                                aria-controls="sugerencias-rubro"
                                aria-autocomplete="list"
                                aria-activedescendant={
                                    indiceSugerencia >= 0 ? `sugerencia-rubro-${indiceSugerencia}` : undefined
                                }
                                autoComplete="off"
                                value={textoRubro}
                                onChange={(event) => {
                                    setRubro('');
                                    setTextoRubro(event.target.value);
                                    setMensajeRubro('');
                                    setIndiceSugerencia(-1);
                                    setMostrarSugerencias(true);
                                }}
                                onFocus={() => setMostrarSugerencias(true)}
                                onKeyDown={handleTeclasRubro}
                                disabled={cargandoRubros || isLoading}
                                placeholder={cargandoRubros ? 'Cargando rubros…' : 'Ej: cafetería, pizza, comercio'}
                                className="w-full bg-transparent py-2.5 text-base font-medium text-slate-800 placeholder-slate-400 placeholder:font-normal outline-none"
                            />
                        </div>

                        {mostrarSugerencias && !cargandoRubros && (
                            <div
                                id="sugerencias-rubro"
                                role="listbox"
                                aria-label="Actividades disponibles"
                                className="absolute left-0 right-0 z-30 mt-2 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl"
                            >
                                <p className="flex items-center justify-between gap-2 px-2 pb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                                    <span>Elegí la actividad que más se parezca a lo que querés abrir</span>
                                    <span className="whitespace-nowrap normal-case tracking-normal text-gcba-secondary">
                                        {sugerencias.length} opciones
                                    </span>
                                </p>
                                {sugerencias.length === 0 ? (
                                    <p className="px-2 py-3 text-sm text-slate-500">
                                        No encontramos “{textoRubro}”. Probá con otra palabra.
                                    </p>
                                ) : (
                                    sugerencias.map((opcion, indice) => {
                                        const resaltada = indice === indiceSugerencia;
                                        return (
                                            <button
                                                key={opcion.rubro}
                                                id={`sugerencia-rubro-${indice}`}
                                                type="button"
                                                role="option"
                                                aria-selected={rubro === opcion.rubro}
                                                onMouseDown={(event) => event.preventDefault()}
                                                onMouseEnter={() => setIndiceSugerencia(indice)}
                                                onClick={() => seleccionarRubro(opcion.rubro)}
                                                className={`flex w-full flex-col gap-0.5 rounded-lg px-3 py-2 text-left transition-colors ${
                                                    resaltada
                                                        ? 'bg-gcba-primary text-white'
                                                        : 'text-slate-800 hover:bg-sky-50'
                                                }`}
                                            >
                                                <span className="text-sm font-semibold">{opcion.titulo}</span>
                                                <span className={`text-xs ${resaltada ? 'text-sky-100' : 'text-slate-500'}`}>
                                                    {opcion.ayuda}
                                                </span>
                                                {opcion.ejemplos && (
                                                    <span className={`text-[11px] italic ${resaltada ? 'text-sky-200' : 'text-gcba-secondary'}`}>
                                                        {opcion.ejemplos}
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        )}

                        {mensajeRubro && (
                            <p className="mt-2 text-xs font-semibold text-rose-700" role="alert">
                                {mensajeRubro}
                            </p>
                        )}
                    </div>

                    {/* Lugar */}
                    <div className="min-w-0 flex-[1.4]">
                        <span
                            id="label-buscador-lugar"
                            className="block text-xs font-bold uppercase tracking-wider text-slate-500"
                        >
                            ¿Dónde querés abrirlo?
                        </span>
                        <div className="mt-1.5 flex items-center rounded-xl border border-slate-200 bg-slate-50/70 px-3 transition-colors focus-within:border-gcba-secondary focus-within:ring-2 focus-within:ring-gcba-secondary/20">
                            <span className="mr-2 text-base text-gcba-secondary" aria-hidden="true">
                                📍
                            </span>
                            <input
                                id="buscador-lugar"
                                aria-labelledby="label-buscador-lugar"
                                type="text"
                                value={lugar}
                                onChange={(event) => setLugar(event.target.value)}
                                placeholder="Ej: Lavalle 1345, CABA"
                                className="w-full bg-transparent py-2.5 text-base font-medium text-slate-800 placeholder-slate-400 placeholder:font-normal outline-none"
                            />
                        </div>
                    </div>

                    {/* Acciones: Voz + Buscar alineados con los campos */}
                    <div className="mt-3 flex shrink-0 items-center justify-end gap-3 sm:mt-0">
                        <button
                            type="button"
                            onClick={handleVoiceSearch}
                            disabled={isLoading}
                            aria-label={vozActiva ? 'Detener dictado' : 'Dictar consulta por voz'}
                            aria-pressed={vozActiva}
                            title={vozActiva
                                ? 'Detener dictado'
                                : `${etiquetaVoz}: dictar por voz (es-AR); si falla se usa transcripción local`}
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full p-0 leading-none transition-all ${
                                estadoVoz === 'escuchando'
                                    ? 'animate-pulse bg-red-50 text-red-600'
                                    : estadoVoz === 'transcribiendo'
                                        ? 'animate-pulse bg-amber-50 text-amber-700'
                                        : 'bg-[#f2f2f2] text-gcba-primary hover:bg-slate-200'
                            }`}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={2}
                                stroke="currentColor"
                                className="h-5 w-5"
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"
                                />
                            </svg>
                        </button>

                        <button
                            type="submit"
                            disabled={isLoading || !puedeBuscar}
                            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gcba-primary px-7 text-base font-semibold leading-none text-white shadow-md transition-colors hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isLoading && (
                                <span
                                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                                    aria-hidden="true"
                                />
                            )}
                            <span>{isLoading ? 'Buscando…' : 'Buscar'}</span>
                            {!isLoading && <span aria-hidden="true">→</span>}
                        </button>
                    </div>
                </div>

                {/* Aviso amigable mientras el backend responde. */}
                {isLoading && (
                    <div
                        className="mt-4 flex items-start gap-3 rounded-xl border border-gcba-secondary/30 bg-sky-50 px-4 py-3 text-sm text-gcba-dark shadow-sm"
                        role="status"
                        aria-live="polite"
                    >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-gcba-secondary border-t-transparent" />
                        </span>
                        <p>
                            <strong className="font-bold">Estamos buscando…</strong> Estamos cruzando la actividad y la
                            dirección que ingresaste para mostrarte los trámites correspondientes. Puede tardar unos segundos.
                        </p>
                    </div>
                )}

                {/* Texto de estado del dictado; el resto de los estados no se muestra. */}
                {mensajeVoz && (
                    <p
                        className="mt-3 text-center text-sm sm:text-base font-semibold text-gcba-dark"
                        role="status"
                        aria-live="polite"
                        style={{ textShadow: '0 0 16px rgba(255,255,255,1), 0 0 5px rgba(255,255,255,1)' }}
                    >
                        {mensajeVoz}
                    </p>
                )}
            </form>
        </div>
    );
};