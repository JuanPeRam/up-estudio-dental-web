import { config, collection, fields } from "@keystatic/core";
import { iconosTarjeta, iconoTarjetaPorDefecto } from "./src/constants/iconosTarjeta";

/**
 * Panel de administración (Keystatic) para que la clínica edite servicios (tratamientos) y equipo.
 *
 * - En producción usa Keystatic Cloud: los propietarios entran con su correo en /keystatic y cada
 *   cambio se guarda como un commit en GitHub; Vercel republica la web en uno o dos minutos.
 *   Requiere la variable de entorno PUBLIC_KEYSTATIC_CLOUD_PROJECT ("equipo/proyecto" de keystatic.cloud).
 * - Sin esa variable (desarrollo local) guarda directamente en los ficheros del proyecto.
 *
 * Los datos viven en src/content/<colección>/*.yaml y las fotos en src/assets/cms/<colección>/<entrada>/.
 * El esquema que lee la web está en src/content.config.ts: si se añade un campo aquí, añádelo allí.
 */
const cloudProject = import.meta.env.PUBLIC_KEYSTATIC_CLOUD_PROJECT as string | undefined;

const imagen = (coleccion: string, label: string, description?: string) =>
  fields.image({
    label,
    description,
    directory: `src/assets/cms/${coleccion}`,
    publicPath: `../../assets/cms/${coleccion}/`,
    validation: { isRequired: true },
  });

const textoAlt = fields.text({
  label: "Descripción de la foto",
  description: "Qué se ve en la foto, para personas ciegas y para Google. Ejemplo: «Doctora revisando la boca de una paciente».",
  validation: { isRequired: true },
});

const orden = fields.integer({
  label: "Orden",
  description: "Posición en la lista: 1 aparece primero.",
  defaultValue: 10,
  validation: { isRequired: true },
});

export default config({
  storage: cloudProject ? { kind: "cloud" } : { kind: "local" },
  ...(cloudProject ? { cloud: { project: cloudProject } } : {}),
  ui: {
    brand: { name: "Up Estudio Dental" },
    navigation: {
      Contenido: ["servicios", "equipo"],
    },
  },
  collections: {
    servicios: collection({
      label: "Servicios (fichas de tratamiento)",
      path: "src/content/servicios/*",
      format: { data: "yaml" },
      slugField: "titulo",
      columns: ["titulo", "orden"],
      schema: {
        titulo: fields.slug({
          name: { label: "Nombre del tratamiento", validation: { isRequired: true } },
          slug: {
            label: "Dirección en la web",
            description: "Aparece en el enlace: /tratamientos/… No la cambies si el tratamiento ya está publicado.",
          },
        }),
        orden,
        resumen: fields.text({
          label: "Resumen corto",
          description: "Una frase con un dato, para la tarjeta del tratamiento. Ejemplo: «Revisión, radiografías y presupuesto por escrito, sin coste».",
          validation: { isRequired: true, length: { max: 110 } },
        }),
        descripcionSeo: fields.text({
          label: "Descripción para Google",
          description: "El texto gris que sale bajo el título en Google. Entre 120 y 160 caracteres, con el tratamiento y «Móstoles». Si lo dejas vacío se usa la entradilla.",
          multiline: true,
          validation: { length: { max: 170 } },
        }),
        etiqueta: fields.text({ label: "Etiqueta (opcional)", description: "Una o dos palabras destacadas, como «Sin coste». Déjalo vacío si no hace falta." }),
        imagen: imagen("servicios", "Foto de la tarjeta", "Foto real de la clínica. Horizontal o vertical; se recorta automáticamente."),
        imagenAlt: textoAlt,
        entradilla: fields.text({
          label: "Entradilla",
          description: "Dos o tres frases bajo el título de la ficha: en qué consiste y para qué sirve.",
          multiline: true,
          validation: { isRequired: true },
        }),
        destacado: fields.checkbox({
          label: "Tratamiento destacado",
          description: "Sale en grande en /tratamientos y en la portada. Recomendado: tres como mucho.",
          defaultValue: false,
        }),
        grupo: fields.select({
          label: "Grupo (si no es destacado)",
          description: "En qué bloque aparece en /tratamientos.",
          options: [
            { label: "Para cuidar la boca todo el año", value: "cuidado" },
            { label: "Cuando algo duele o molesta", value: "molestia" },
          ],
          defaultValue: "cuidado",
        }),
        resuelve: fields.text({
          label: "Qué resuelve",
          description: "Una frase, dicha como lo entiende el paciente. Ejemplo: «Cuando una caries profunda daña el nervio, salvamos el diente en lugar de extraerlo». Si lo dejas vacío se usa el resumen.",
          multiline: true,
        }),
        paraQuien: fields.text({
          label: "Para quién (solo destacados)",
          description: "Una o dos frases. Ejemplo: «Para niños desde los 7 años y adultos a cualquier edad».",
          multiline: true,
        }),
        tecnologia: fields.object(
          {
            icono: fields.select({
              label: "Icono",
              options: [
                { label: "Escáner / diagnóstico", value: "scan-search" },
                { label: "Sonrisa", value: "smile" },
                { label: "Rayo (rapidez)", value: "zap" },
              ],
              defaultValue: "scan-search",
            }),
            etiqueta: fields.text({ label: "Etiqueta", description: "Ejemplo: Tecnología, En la clínica" }),
            valor: fields.text({ label: "Valor", description: "Ejemplo: Escáner 3D iTero" }),
          },
          { label: "Tecnología o detalle destacado (opcional)", description: "Sale como dato oscuro junto a los datos clave. Vacío para ocultarlo." },
        ),
        galeria: fields.array(
          fields.object({ imagen: imagen("servicios", "Foto"), imagenAlt: textoAlt }),
          { label: "Fotos extra (solo destacados)", description: "Dos fotos que acompañan a la principal en /tratamientos.", itemLabel: (p) => p.fields.imagenAlt.value },
        ),
        profesionales: fields.array(
          fields.object({
            persona: fields.relationship({ label: "Persona", collection: "equipo", validation: { isRequired: true } }),
            nota: fields.text({ label: "Una línea sobre su experiencia", description: "Ejemplo: Más de 25 años en ortodoncia" }),
          }),
          { label: "Quién lo atiende", description: "Profesionales del equipo que hacen este tratamiento.", itemLabel: (p) => p.fields.persona.value ?? "" },
        ),
        datos: fields.array(
          fields.object({
            icono: fields.select({
              label: "Icono",
              options: [
                { label: "Precio (€)", value: "euro" },
                { label: "Duración (reloj)", value: "clock" },
                { label: "Frecuencia (repetir)", value: "repeat" },
                { label: "Fecha (calendario)", value: "calendar" },
              ],
              defaultValue: "euro",
            }),
            etiqueta: fields.text({ label: "Etiqueta", description: "Ejemplo: Precio" }),
            valor: fields.text({ label: "Valor", description: "Ejemplo: Gratuita, 45-60 min, Según valoración" }),
          }),
          { label: "Datos clave (precio, duración…)", description: "Hasta tres datos. Si no hay precio cerrado, escribe «Según valoración».", itemLabel: (p) => `${p.fields.etiqueta.value}: ${p.fields.valor.value}` },
        ),
        pasos: fields.object(
          {
            titulo: fields.text({ label: "Título del bloque", description: "Ejemplo: Cómo es tu visita, paso a paso" }),
            items: fields.array(
              fields.object({
                titulo: fields.text({ label: "Paso" }),
                texto: fields.text({ label: "Explicación", multiline: true }),
              }),
              { label: "Pasos", itemLabel: (p) => p.fields.titulo.value },
            ),
          },
          { label: "Pasos del tratamiento (opcional)", description: "Déjalo sin pasos para no mostrar este bloque." },
        ),
        incluye: fields.object(
          {
            titulo: fields.text({ label: "Título del bloque", description: "Ejemplo: Qué incluye" }),
            items: fields.array(fields.text({ label: "Elemento" }), { label: "Lista", itemLabel: (p) => p.value }),
            boton: fields.text({ label: "Texto del botón", description: "Ejemplo: Pedir revisión gratuita" }),
          },
          { label: "Qué incluye (opcional)", description: "Lista con marca de verificación junto a los pasos. Vacía para ocultarla." },
        ),
        tarjetas: fields.object(
          {
            titulo: fields.text({ label: "Título del bloque", description: "Ejemplo: Señales de que ya te toca" }),
            items: fields.array(
              fields.object({
                icono: fields.select({ label: "Icono", options: [...iconosTarjeta], defaultValue: iconoTarjetaPorDefecto }),
                titulo: fields.text({ label: "Título" }),
                texto: fields.text({ label: "Texto", multiline: true }),
              }),
              { label: "Tarjetas", itemLabel: (p) => p.fields.titulo.value },
            ),
          },
          { label: "Tarjetas informativas (opcional)", description: "Hasta cuatro tarjetas breves. Vacío para ocultar." },
        ),
        beneficios: fields.object(
          {
            titulo: fields.text({ label: "Título" }),
            texto: fields.text({ label: "Texto", multiline: true }),
            items: fields.array(fields.text({ label: "Beneficio" }), { label: "Lista de beneficios", itemLabel: (p) => p.value }),
          },
          { label: "Beneficios (opcional)", description: "Bloque destacado con una lista. Vacío para ocultar." },
        ),
        tratamientos: fields.array(
          fields.object({
            titulo: fields.text({ label: "Nombre" }),
            texto: fields.text({ label: "Descripción", multiline: true }),
            imagen: imagen("servicios", "Foto"),
            imagenAlt: textoAlt,
            puntos: fields.array(fields.text({ label: "Dato" }), { label: "Datos breves", description: "Ejemplo: Sesión de 30 min", itemLabel: (p) => p.value }),
          }),
          { label: "Tratamientos dentro del servicio (opcional)", description: "Para servicios con varios tratamientos: foto y texto alternados.", itemLabel: (p) => p.fields.titulo.value },
        ),
        preguntas: fields.object(
          {
            titulo: fields.text({ label: "Título del bloque", description: "Ejemplo: Preguntas frecuentes" }),
            items: fields.array(
              fields.object({ pregunta: fields.text({ label: "Pregunta" }), respuesta: fields.text({ label: "Respuesta", multiline: true }) }),
              { label: "Preguntas", itemLabel: (p) => p.fields.pregunta.value },
            ),
          },
          { label: "Preguntas frecuentes (opcional)", description: "Vacío para ocultar." },
        ),
        avisoCancelacion: fields.checkbox({ label: "Mostrar la política de cancelación", defaultValue: false }),
        cierre: fields.object(
          {
            titulo: fields.text({ label: "Título", validation: { isRequired: true } }),
            texto: fields.text({ label: "Texto", multiline: true }),
            mensajeWhatsapp: fields.text({
              label: "Tratamiento en el mensaje de WhatsApp",
              description: "Completa la frase «Hola, me gustaría pedir cita para…». Ejemplo: una limpieza bucal",
            }),
          },
          { label: "Banda final de cita" },
        ),
      },
    }),

    equipo: collection({
      label: "Equipo",
      path: "src/content/equipo/*",
      format: { data: "yaml" },
      slugField: "nombre",
      columns: ["nombre", "orden"],
      schema: {
        nombre: fields.slug({
          name: { label: "Nombre completo", validation: { isRequired: true } },
          slug: { label: "Dirección de su ficha", description: "Aparece en el enlace: /equipo/… No la cambies si ya está publicada." },
        }),
        orden,
        area: fields.select({
          label: "Dónde aparece en la página del equipo",
          description: "«En el gabinete» para quienes atienden a pacientes; «Dirección» para quien gestiona la clínica.",
          options: [
            { label: "En el gabinete (dentistas y especialistas)", value: "clinica" },
            { label: "Dirección y gestión", value: "gestion" },
          ],
          defaultValue: "clinica",
        }),
        especialidades: fields.array(fields.text({ label: "Especialidad" }), {
          label: "Especialidades",
          description: "Hasta tres. Ejemplo: Ortodoncia, Odontopediatría",
          itemLabel: (p) => p.value,
        }),
        biografia: fields.text({ label: "Biografía", description: "Tres o cuatro frases con su formación y experiencia reales.", multiline: true, validation: { isRequired: true } }),
        colegiado: fields.text({
          label: "Nº de colegiado (opcional)",
          description: "Número del Colegio de Dentistas. Ejemplo: 28012345. Da confianza a pacientes y a Google; déjalo vacío si no aplica.",
        }),
        formacion: fields.array(fields.text({ label: "Título" }), {
          label: "Formación (opcional)",
          description: "Un título por línea, con el centro. Ejemplo: Máster en Implantoprótesis, Universidad Rey Juan Carlos",
          itemLabel: (p) => p.value,
        }),
        retrato: imagen("equipo", "Retrato", "Vertical, a ser posible sobre el fondo turquesa de los demás retratos y con espacio sobre la cabeza."),
        retratoAlt: fields.text({ label: "Descripción del retrato", description: "Normalmente, su nombre.", validation: { isRequired: true } }),
        enPortada: fields.checkbox({ label: "Mostrar en la portada", description: "La portada muestra hasta cinco personas.", defaultValue: true }),
      },
    }),
  },
});
