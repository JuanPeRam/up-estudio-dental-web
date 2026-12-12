/**
 * Accesos de «¿Qué te pasa?» en /tratamientos: lo que dice el paciente → el tratamiento que lo atiende.
 * `id` es el nombre del fichero en src/content/servicios (y el ancla del capítulo). Si un tratamiento
 * se borra en Keystatic, su acceso desaparece solo. `urgente` lo marca en oscuro.
 */
export const queTePasa = [
  { texto: "Me duele una muela", id: "endodoncia", nota: "Endodoncia · urgencias 24 h", urgente: true },
  { texto: "Me sangran las encías", id: "periodoncia" },
  { texto: "Quiero los dientes rectos", id: "ortodoncia-invisalign" },
  { texto: "Primera revisión de mi hijo", id: "odontopediatria" },
  { texto: "Me falta una pieza", id: "implantes-dentales" },
  { texto: "Quiero los dientes más blancos", id: "blanqueamiento-dental" },
] as const;

export const gruposTratamiento = {
  cuidado: { titulo: "Para cuidar la boca todo el año", lead: "Lo que conviene hacer aunque no duela nada." },
  molestia: { titulo: "Cuando algo duele o molesta", lead: "Si te duele hoy, llámanos: no esperes a que vaya a más." },
} as const;
