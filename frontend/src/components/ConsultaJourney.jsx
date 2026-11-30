/**
 * @file ConsultaJourney.jsx
 * @description Componente contenedor principal para el flujo de consulta interactiva (SGI TECBA).
 * Reestructurado con un layout vertical óptimo: el mapa geográfico urbano se ubica en la
 * parte superior a ancho completo, con el acceso directo a trámites apenas debajo del
 * mapa y los paneles de información detallada y resultados desplegados más abajo.
 * @author Equipo Frontend - SGI TECBA
 */

import { useEffect, useRef, useState } from 'react';
import { HomeCards } from './HomeCards';
import MapView from './MapView';
import { ResultPanel } from './ResultPanel';
import { SearchBox } from './SearchBox';
import TramitesView from './TramitesView';

const VISTAS = {
    RESULTADO: 'resultado',
    TRAMITES: 'tramites',
};


/**
 * Componente ConsultaJourney
 * Gestiona la navegación interna entre la vista de resultados y trámites de forma directa.
 * 
 * @param {Object} props - Propiedades del componente.
 * @param {Object|null} props.data - Datos de la ubicación y resultados devueltos por la API.
 * @param {string} props.direccionBusqueda - Texto del lugar ingresado en el buscador.
 * @param {string} props.rubroBusqueda - Rubro seleccionado en el buscador.
 * @param {string} props.error - Mensaje de error en caso de fallo en la petición HTTP.
 * @param {boolean} props.isLoading - Indicador de estado de carga activo.
 * @param {Function} props.onSearch - Función callback para disparar la consulta al backend.
 * @returns {JSX.Element} Estructura completa del journey de consulta.
 */
export function ConsultaJourney({
    data,
    direccionBusqueda,
    rubroBusqueda,
    error,
    isLoading,
    onSearch,
    onReset,
}) {
    // Estado local para gestionar la vista activa dentro del flujo del usuario
    const [vista, setVista] = useState(VISTAS.RESULTADO);
    // Estado para saber si el usuario quiere editar la consulta activa cuando ya hay resultados
    const [editandoBusqueda, setEditandoBusqueda] = useState(false);

    const resultadosRef = useRef(null);

    // Obtención de la dirección normalizada o original para las vistas secundarias
    const direccionConfirmacion = data?.ubicacion?.direccion_normalizada
        || data?.ubicacion?.direccion_original
        || direccionBusqueda;

    // Desplazamiento automático suave hacia los resultados cuando llegan los datos
    useEffect(() => {
        if (data && resultadosRef.current) {
            const timer = setTimeout(() => {
                resultadosRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 120);
            return () => clearTimeout(timer);
        }
    }, [data]);

    /**
     * Manejador para reiniciar la vista a resultados al realizar una nueva búsqueda.
     * @param {{rubro: string, direccion: string}} consulta - Campos del buscador.
     */
    const handleSearch = (consulta) => {
        setEditandoBusqueda(false);
        setVista(VISTAS.RESULTADO);
        onSearch(consulta);
    };

    return (
        <>
            {/* Vista Directa de Trámites y Requisitos (Los 5 pasos) */}
            {vista === VISTAS.TRAMITES && (
                <TramitesView
                    direccionBusqueda={direccionConfirmacion}
                    rubroInicial={rubroBusqueda || data?.actividad_detectada}
                    ubicacion={data?.ubicacion}
                    data={data}
                    onBackToConfirmacion={() => setVista(VISTAS.RESULTADO)}
                />
            )}

            {/* Vista Principal de Resultados */}
            {vista === VISTAS.RESULTADO && (
                <>
                    {/* Modo Resumen: Si ya hay resultados y no se está editando, mostramos la barra compacta con opción de editar */}
                    {data && !editandoBusqueda ? (
                        <div className="w-full max-w-6xl mx-auto mb-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-white p-4 sm:px-6 shadow-md border border-slate-200">
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                        Consulta actual:
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 text-sm sm:text-base">
                                        🏷️ {rubroBusqueda || data?.actividad_detectada}
                                    </span>
                                    <span className="text-slate-300 hidden sm:inline">•</span>
                                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 text-sm sm:text-base">
                                        📍 {direccionConfirmacion}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setEditandoBusqueda(true)}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-gcba-primary hover:bg-slate-100 transition-colors shadow-sm"
                                        title="Modificar los campos de la búsqueda actual"
                                    >
                                        <span>✏️</span> Modificar
                                    </button>
                                    {onReset && (
                                        <button
                                            type="button"
                                            onClick={onReset}
                                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors shadow-sm"
                                            title="Limpiar consulta y volver al inicio"
                                        >
                                            <span>↺</span> Nueva búsqueda
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* Buscador completo: Al inicio o cuando el usuario presiona "Modificar búsqueda" */
                        <div className="relative mb-6">
                            <SearchBox
                                onSearch={handleSearch}
                                isLoading={isLoading}
                                rubroInicial={rubroBusqueda || data?.actividad_detectada || ''}
                                lugarInicial={direccionBusqueda || ''}
                            />
                            {data && editandoBusqueda && (
                                <div className="text-center mt-[-1.5rem] mb-6">
                                    <button
                                        type="button"
                                        onClick={() => setEditandoBusqueda(false)}
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 bg-white/90 backdrop-blur-sm px-3.5 py-1.5 rounded-full border border-slate-200 shadow-sm transition-colors"
                                    >
                                        ✕ Cancelar y volver al resultado actual
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Alerta de Error de Conexión */}
                    {error && (
                        <div className="max-w-4xl mx-auto mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
                            <p className="font-semibold">Error de Conexión.</p>
                            <p className="mt-1">{error}</p>
                        </div>
                    )}

                    {/* Layout Vertical Optimizado: Mapa en la parte superior y paneles abajo */}
                    <div ref={resultadosRef} id="seccion-resultados" className="scroll-mt-6 flex flex-col gap-6 w-full">

                        {/* 1. Visor Geográfico Urbano (Mapa Arriba) */}
                        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-4 w-full flex flex-col">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-bold text-gcba-dark flex items-center gap-2">
                                    <span>📍</span> Visor Geográfico Urbano
                                </h3>
                                <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                                    Ciudad 3D · GCBA
                                </span>
                            </div>
                            <div className="w-full h-[450px]">
                                <MapView location={data?.ubicacion} />
                            </div>

                            {/* Acceso directo a trámites justo debajo del mapa */}
                            {data && (
                                <div className="mt-3 flex justify-center">
                                    <button
                                        type="button"
                                        onClick={() => setVista(VISTAS.TRAMITES)}
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gcba-primary px-10 py-3 text-base font-semibold text-white shadow-md transition-colors hover:bg-blue-900"
                                    >
                                        Ver trámites <span aria-hidden="true">→</span>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* 2. Panel de Información (Abajo) */}
                        <div className="w-full">
                            <ResultPanel data={data} />
                        </div>
                    </div>

                    {/* Tarjetas de Home inferiores */}
                    <HomeCards />
                </>
            )}
        </>
    );
}