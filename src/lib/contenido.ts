import { getCollection } from "astro:content";

/** Lecturas de las colecciones editables, ordenadas por el campo «orden» y, a igualdad, por nombre. */
export async function getServicios() {
  const all = await getCollection("servicios");
  return all.sort((a, b) => a.data.orden - b.data.orden || a.data.titulo.localeCompare(b.data.titulo, "es"));
}

export async function getEquipo() {
  const all = await getCollection("equipo");
  return all.sort((a, b) => a.data.orden - b.data.orden || a.data.nombre.localeCompare(b.data.nombre, "es"));
}

/**
 * Tratamientos listos para presentarse como capítulos (/tratamientos y portada): con las personas
 * del equipo ya resueltas y una pregunta destacada. Si el tratamiento no tiene preguntas frecuentes,
 * se usa «Qué incluye» o la primera tarjeta informativa, para que ningún capítulo quede sin ese bloque.
 */
const pregunta = (t: string) => (t.startsWith("¿") ? t : `¿${t}?`);

export async function getCapitulos() {
  const [servicios, equipo] = await Promise.all([getServicios(), getEquipo()]);
  const porId = new Map(equipo.map((p) => [p.id, p]));
  return servicios.map((s) => {
    const d = s.data;
    const faq = d.preguntas?.items[0];
    const incluye = d.incluye?.items.length ? d.incluye : null;
    const tarjeta = d.tarjetas?.items[0];
    const destacada = faq
      ? { pregunta: faq.pregunta, respuesta: faq.respuesta, mas: (d.preguntas?.items.length ?? 0) > 1 }
      : incluye
        ? { pregunta: pregunta(incluye.titulo || "Qué incluye"), respuesta: `${incluye.items.map((x, i) => (i ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join(", ")}.`, mas: false }
        : tarjeta
          ? { pregunta: tarjeta.titulo, respuesta: tarjeta.texto, mas: false }
          : null;
    const profesionales = d.profesionales.flatMap((p) => {
      const persona = porId.get(p.persona);
      return persona ? [{ id: persona.id, nombre: persona.data.nombre, retrato: persona.data.retrato, nota: p.nota }] : [];
    });
    return { id: s.id, data: d, destacada, profesionales, href: `/tratamientos/${s.id}` };
  });
}
export type Capitulo = Awaited<ReturnType<typeof getCapitulos>>[number];

/**
 * Quién hace cada tratamiento, leído del campo «Quién lo atiende» de cada ficha de tratamiento.
 * Sirve en los dos sentidos: los tratamientos de una persona (su ficha) y el cuadro «cada tratamiento,
 * con su especialista» de /equipo. Solo salen los tratamientos que tienen a alguien asignado.
 */
export async function getQuienAtiende() {
  const capitulos = await getCapitulos();
  return capitulos
    .filter((c) => c.profesionales.length > 0)
    .map((c) => ({ id: c.id, titulo: c.data.titulo, resumen: c.data.resumen, href: c.href, profesionales: c.profesionales }));
}
