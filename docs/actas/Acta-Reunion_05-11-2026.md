# ACTA DE REUNIÓN N.º [3]

**Proyecto:** Copiloto para la Inclusión: asistente virtual bidireccional de Lengua de Señas Colombiana (LSC)

**Fecha:** 5 de noviembre de 2026
**Hora de inicio:** 16:53  **Hora de finalización:** 19:52
**Duración:** 2 h 58 min (según el informe de asistencia de Microsoft Teams)
**Medio:** Microsoft Teams

## Asistentes

| Nombre | Correo institucional | Primera unión |
|---|---|---|
| Juan Pablo Mosquera Hinestroza | juanpablomosquera@estudiante.uniajc.edu.co | 4:53 p. m. |
| Samuel David Montenegro Gómez | sdmontenegro@estudiante.uniajc.edu.co | 4:57 p. m. |

Asistieron 2 integrantes. Promedio de tiempo de asistencia: 2 h 53 min.

## Objetivo de la reunión

Cerrar la tabla de evidencias contra el repositorio, revisar las exigencias del tercer corte (desarrollo del tercer objetivo específico) y ajustar el plan de sprints, la trazabilidad de objetivos y el cálculo del alcance para el documento.

## Temas tratados

1. **Tabla de evidencias frente al repositorio de GitHub.** Se verificó la estructura de carpetas y los enlaces. El documento de requisitos (PDF) está en la carpeta de requerimientos y contiene los requisitos funcionales y no funcionales, las restricciones y las fichas de historias de usuario, por lo que no hace falta un archivo aparte para las historias. Juan Pablo ya había puesto los enlaces como hipervínculos. Se repasaron los estados de cada fila (pendiente, en desarrollo, generado), incluidos el apéndice A (`copilito.sql`) y la matriz de trazabilidad de la Tabla 21. Se notó que la guía no contempla la carpeta de actas ni la de wireframes de baja fidelidad (flujos, arquitectura y modelos entidad-relación), que sí existen en el repositorio. Al final la tabla se pegó en el documento como versión que podrá ajustarse después.

2. **Prototipo navegable.** Se leyó el criterio de la guía («revisado frente a los requisitos no funcionales y aprobado por el director») y se constató que el proyecto aún no cuenta con director asignado, por lo que ese punto queda pendiente.

3. **Lectura de la guía del tercer corte.** El propósito es demostrar con código una versión ejecutable, con pruebas y trazabilidad, de al menos el 70 % de las funciones, módulos, componentes y flujos definidos en el diseño del segundo corte. También se revisaron los entregables comunes (varios ya estaban hechos y se agregó una fila nueva de «datos y autorizaciones», sobre identificar datos no públicos y gestionar la carta de aval; por ahora el proyecto no usa datos no públicos), el documento académico actualizado (correcciones del segundo corte y desarrollo del punto 3, método) y la ruta Scrum. Se decidió avanzar primero en los entregables documentales y dejar la codificación para después.

4. **Encuesta a la comunidad.** Se identificó que la encuesta de necesidades debe hacerse antes de programar. Se propuso crear el formulario y difundirlo entre la comunidad de Cali en general, además de escribir por correo a fundaciones que trabajen con personas con diversidad funcional auditiva y recoger las respuestas en un tiempo definido. Se aceptó que parte de los datos tendrá menor relevancia, pero igualmente aportan información para continuar.

5. **Antecedentes.** Se comentó que en GitHub hay proyectos parecidos útiles, pero que no se incluirían como antecedentes formales por no ser documentos académicos citables; se mantendrán los antecedentes de fuentes académicas.

6. **Plan de sprints y trazabilidad de objetivos.** Se detectó una inconsistencia: la guía habla del «tercer objetivo orientado a la implementación», pero en el documento el OE3 es de desarrollo y el OE4 es el de implementación. Se acordó seleccionar del *product backlog* las historias con trazabilidad a los OE3 y OE4, solo las necesarias para cumplir los requisitos y el 70 %. Con apoyo de una IA se armó una propuesta de sprints 4 a 9 que cubre cerca del 76,5 % del alcance, con un sprint 10 de reserva y la sugerencia de historias alternativas (por ejemplo HU-11) por si alguna no se logra. Se observó que, al pedir «lo justo para el 70 %», la IA tomó historias salteadas por puntaje en lugar de seguir el orden de prioridad; se aceptó como tabla de baja fidelidad y se pegó así.

7. **Orden de desarrollo y entrenamiento del modelo.** Samuel mostró cautela con incluir el OE4 porque habla de entrenar la IA. Juan Pablo propuso desarrollar primero interfaz, backend y base de datos, y ver después los modelos (MediaPipe, TensorFlow y Keras), revisando antes qué modelos hay disponibles.

8. **Ajustes al texto del sprint y al documento.**
   - Se revisó el objetivo del sprint (capturar la seña con la cámara sin enviar video, reconocerla con el modelo CNN y entregar el texto). Juan Pablo señaló que el modelo solo entrega texto y que la voz debe producirla otro componente de texto a voz. Samuel recordó que en algún diagrama o en el Figma de baja fidelidad el avatar 3D aparecía haciendo ambas cosas; **queda por verificar** cuál es la versión vigente.
   - Se corrigieron las condiciones previas para que solo mencionen lo que ya existe (base de datos, interfaz y arquitectura); aún faltan vocabulario y consentimiento.
   - Se agregó el numeral 3.12.3, «Cálculo del alcance»: un elemento cuenta como implementado solo cuando todas las historias que lo construyen están terminadas y probadas conforme a la definición de «hecho». La propuesta contempla 11 de 14 componentes y alrededor de 15 de las 19 historias de usuario, con un total cercano al 76 %.
   - Se descartó incluir una tabla de lo que queda sin hacer y otra de relación con las seis actividades de la ruta, por considerarlas innecesarias.

9. **Base de datos y control de versiones.** Se confirmó que el esquema (`copilito.sql`) ya está hecho y publicado en el repositorio como apéndice, y que el uso de Git/GitHub cubre el requisito de código versionado.

## Acuerdos y decisiones

1. Priorizar los entregables documentales del tercer corte antes de codificar.
2. Seleccionar para los sprints solo las historias necesarias, con trazabilidad a los OE3 y OE4, para cubrir al menos el 70 %.
3. Desarrollar primero interfaz, backend y base de datos; los modelos de reconocimiento se abordan después.
4. Incluir el numeral 3.12.3 («Cálculo del alcance») en el documento.
5. Crear la encuesta y difundirla a la comunidad de Cali y a fundaciones del sector.
6. Mantener como antecedentes solo fuentes académicas.
7. Consultar a la docente en la reunión del día siguiente si el apéndice y el artefacto de base de datos están bien planteados y cómo desarrollar el punto 3 del método.

## Tareas y responsables

| Tarea | Responsable | Estado |
|---|---|---|
| Verificar enlaces y estructura de la tabla de evidencias contra el repositorio | Ambos | Realizada en la reunión |
| Pegar la tabla de evidencias y la tabla de sprints en el documento | Juan Pablo Mosquera | Realizada en la reunión |
| Ajustar condiciones previas y numeral 3.12.3 | Ambos | Realizada en la reunión |
| Crear el formulario de la encuesta y definir su difusión (comunidad y fundaciones) | [por definir] | Pendiente |
| Verificar si el avatar 3D produce la voz o si es un módulo aparte | Samuel Montenegro | Pendiente |
| Gestionar la carta de aval / revisar los datos no públicos | [por definir] | Pendiente |
| Consultar a la docente las dudas sobre apéndice y punto 3 del método | Ambos | Pendiente |
| Completar los demás entregables comunes del tercer corte | Ambos | Pendiente |

**Próxima reunión:** [fecha y hora por definir]

---

**Elaborada por:** [por definir]
**Revisada por:** [por definir]

## Evidencia

Captura del informe de asistencia de Microsoft Teams:

![Informe de asistencia de Teams del 5 de noviembre de 2026](Informes_de_asistencia/Asistencia_2026-11-05.jpeg)
