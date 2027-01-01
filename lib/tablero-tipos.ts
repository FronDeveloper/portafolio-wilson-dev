/**
 * Tipos del tablero por colaborador.
 * Módulo puro (sin imports de servidor): lo usan la capa de datos y los
 * componentes cliente.
 */

import type { ChecklistItem, Hito, UsuarioPanel } from "./proyectos-db";

export const MAX_COLUMNAS_TABLERO = 20;
export const MAX_TARJETAS_TABLERO = 500;
export const MAX_ETIQUETAS_PROYECTO = 40;
export const MAX_ETIQUETAS_POR_TARJETA = 8;
export const MAX_ADJUNTOS_TARJETA = 30;
export const MAX_COMENTARIOS_TARJETA = 200;
export const MAX_ACTIVIDAD_TARJETA = 60;
export const MAX_ITEMS_CHECKLIST = 50;

export type TipoAdjunto =
  | "drive"
  | "figma"
  | "github"
  | "pdf"
  | "imagen"
  | "otro";

/** Datos mínimos de un usuario que necesitan los componentes del tablero. */
export interface UsuarioMini {
  id: string;
  nombre: string;
  email?: string;
}

export interface TableroColaborador {
  id: string;
  proyectoId: string;
  usuarioId: string;
  nombre: string;
  /** Fondo personalizado: hex, `grad:*`, URL de imagen http(s) o data URL de imagen local. */
  fondo?: string;
  creadoEn: string;
}

export interface ColumnaTablero {
  id: string;
  tableroId: string;
  titulo: string;
  orden: number;
  color?: string;
  wipLimit?: number;
  creadaEn: string;
}

export interface TarjetaAdjunto {
  id: string;
  tipo: TipoAdjunto;
  nombre: string;
  url: string;
  thumbnailUrl?: string;
  subidoPor: string;
  subidoEn: string;
}

export interface TarjetaComentario {
  id: string;
  autorId: string;
  autorNombre: string;
  texto: string;
  creadoEn: string;
  editadoEn?: string;
  reacciones: string[];
}

export interface TarjetaActividad {
  id: string;
  usuarioNombre: string;
  texto: string;
  creadoEn: string;
}

export interface TarjetaTablero {
  id: string;
  columnaId: string;
  proyectoId: string;
  hitoMacroId?: string;
  titulo: string;
  descripcion: string;
  /** Portada de la tarjeta: hex, `grad:*`, URL de imagen http(s) o data URL de imagen local. */
  portada?: string;
  orden: number;
  fechaInicio?: string;
  fechaVence?: string;
  fechaCompletada?: string;
  asignadoA?: string;
  etiquetas: string[];
  checklist: ChecklistItem[];
  adjuntos: TarjetaAdjunto[];
  comentarios: TarjetaComentario[];
  actividad: TarjetaActividad[];
  creadoEn: string;
  actualizadoEn: string;
  archivada: boolean;
}

/** Resumen del proyecto que acompaña a los tableros por colaborador. */
export interface ProyectoResumenTablero {
  id: string;
  nombre: string;
  cliente?: string;
  descripcion?: string;
  estado?: string;
  fechaEntrega?: string;
}

export interface EtiquetaProyecto {
  id: string;
  proyectoId: string;
  usuarioId?: string;
  nombre: string;
  color: string;
  creadaEn: string;
}

export interface ColumnaInput {
  titulo: string;
  color?: string;
  wipLimit?: number;
}

export interface TarjetaInput {
  columnaId: string;
  titulo: string;
  descripcion?: string;
  portada?: string;
  hitoMacroId?: string;
  fechaInicio?: string;
  fechaVence?: string;
  asignadoA?: string;
  etiquetas?: string[];
  checklist?: ChecklistItem[];
}

export type TarjetaUpdate = Partial<
  Pick<
    TarjetaTablero,
    | "titulo"
    | "descripcion"
    | "fechaInicio"
    | "fechaVence"
    | "asignadoA"
    | "etiquetas"
    | "checklist"
    | "archivada"
  >
> & {
  hitoMacroId?: string | null;
  portada?: string | null;
  orden?: number;
  fechaCompletada?: string | null;
};

export interface EtiquetaInput {
  nombre: string;
  color: string;
  usuarioId?: string;
}

export interface AdjuntoInput {
  tipo?: TipoAdjunto;
  nombre: string;
  url: string;
  thumbnailUrl?: string;
}

export interface TableroSeguimiento {
  tablero: TableroColaborador;
  proyectoId: string;
  proyectoNombre: string;
  colaborador: UsuarioPanel;
  columnas: ColumnaTablero[];
  tarjetas: TarjetaTablero[];
  etiquetas: EtiquetaProyecto[];
  hitosMacro: Hito[];
}
