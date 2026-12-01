# ACTA DE REUNIÓN N.º [4]

**Proyecto:** Copiloto para la Inclusión: asistente virtual bidireccional de Lengua de Señas Colombiana (LSC)

**Fecha:** 12 de noviembre de 2026
**Hora de inicio:** 19:51  **Hora de finalización:** 23:38
**Duración:** 3 h 46 min (según el informe de asistencia de Microsoft Teams)
**Medio:** Microsoft Teams

## Asistentes

| Nombre | Correo institucional | Primera unión |
|---|---|---|
| Samuel David Montenegro Gómez | sdmontenegro@estudiante.uniajc.edu.co | 7:51 p. m. |
| Juan Pablo Mosquera Hinestroza | juanpablomosquera@estudiante.uniajc.edu.co | 7:53 p. m. |

Asistieron 2 integrantes. Promedio de tiempo de asistencia: 3 h 44 min.

## Objetivo de la reunión

Preparar el inicio del desarrollo del tercer corte: configurar el entorno de trabajo colaborativo, revisar la ruta Scrum, buscar proyectos de referencia de LSC y revisar un primer prototipo web generado con una herramienta de IA.

## Temas tratados

1. **Registro de las reuniones.** Se confirmó que solo se transcribe la reunión y no se graba. Se acordó no subir grabaciones al repositorio, porque es público y resultaría invasivo. Se propuso también tener un enlace fijo de reunión para guardar siempre allí las transcripciones; como no hay un horario fijo, se evaluará cómo crear la reunión recurrente en el calendario de Teams (se mencionó el rango después de las 6:00 p. m.). Ambos tuvieron fallos de carga de Teams y del calendario durante la sesión.

2. **Orden de documentos.** Juan Pablo reorganizó las carpetas locales (trabajo de grado, documento de requisitos, reuniones) y se revisó material generado con IA para el segundo entregable (un diagrama y una presentación), que luego se pasará a formato Word.

3. **Entorno de trabajo colaborativo.** Samuel no podía entrar al repositorio ni a la sesión compartida (Live Share): la invitación como colaborador estaba pendiente y, una vez aceptada, se le otorgaron permisos de lectura y escritura. Después Samuel identificó que el fallo de Live Share se debe a un problema conocido de la versión actual de Visual Studio Code, por lo que deberá instalar una versión anterior o esperar la corrección.

4. **Guía del tercer corte (ruta Scrum).** Se leyeron los entregables (documento académico actualizado, cumplimiento del tercer objetivo con una implementación mínima del 70 %, integración con la base de datos, pruebas, trazabilidad y trabajo pendiente) y las actividades: implementar las historias priorizadas, integrar componentes y base de datos, y aplicar calidad durante la construcción (revisiones entre integrantes, estándares de código, gestión de defectos y decisiones o cambios justificados y trazables). Se concluyó que lo que sigue es codificar.

5. **Uso de herramientas de IA.** Juan Pablo usa OpenCode (agente con modelos gratuitos o locales) y comentó que Codex (OpenAI) y Claude Code requieren suscripción de pago; Samuel señaló que la IA de GitHub le entrega código muy básico. Se planteó que no es necesario conocer cada línea de sintaxis, pero sí la estructura, los módulos y qué hace cada archivo, de modo que puedan explicarlo. Se observó que el documento principal no menciona el uso de estas herramientas.

6. **Orden de desarrollo.** Se acordó avanzar primero con la página (ya hay wireframes) y conectarla con la base de datos; luego construir el backend y la API; y después integrar el modelo CNN. Se propuso pedir a la IA un paso a paso.

7. **Búsqueda de referentes de LSC.** Se exploraron un diccionario de LSC (se observó que las glosas no se conjugan) y varios repositorios: un intérprete de LSC en Kotlin, un proyecto web que reconoce el alfabeto de LSC y algunas palabras directamente en el navegador (con modelo local, MLP para letras y LSTM para palabras, ambos en TensorFlow), y otro que trae un banco de unas 90 señas con 20 muestras por seña, un programa de cámara en vivo, modelos entrenados y una app Android. En la prueba en vivo del proyecto web se detectaron bien ambas manos y se reconocieron varias letras y algún saludo, con porcentaje de confianza. Las letras con movimiento (G, H, J, Ñ, S, Z) no están incluidas en ese tipo de reconocimiento estático. Se discutió qué partes se podrían reutilizar y la necesidad de citar y revisar licencias, y que algunos usan un número distinto de valores por mano al de nuestro documento (63).

8. **Idea de alcance del entregable.** Samuel propuso presentar primero solo el módulo de cámara con reconocimiento de letras, sin la llamada completa, y dejar la reunión virtual para después.

9. **Primer prototipo web generado con IA.** Juan Pablo generó con OpenCode un prototipo con modo seña y modo voz, inicio de conversación, avatar 2D como marcador (SVG), grabaciones limitadas a 60 segundos con descarte del audio tras la transcripción, y un modo de datos simulados. Según el resumen de la propia herramienta, la normalización del vector se hace respecto a la muñeca y se escala por la distancia 3D máxima, el backend real no está implementado, y los archivos Docker quedaron listos pero no se verificaron. En la prueba la interfaz sí «habló» el resultado, pero se concluyó que los datos mostrados eran simulados y no se sabe si ya se carga el modelo. Se hizo un commit local sin `push` y se habló de ignorar archivos innecesarios y agregar un README con la estructura del proyecto.

10. **Conocer las tecnologías.** Juan Pablo expresó que, aunque la IA dejó algo funcional, no tiene claro qué hace cada pieza (MediaPipe, CNN, modelo, de dónde se carga). Se acordó que cada uno investigue las tecnologías para poder explicar cómo se organiza el sistema.

11. **Actas.** Se mencionó que el acta se generará con IA y se ajustará después; se concluyó que las actas son necesarias como evidencia.

## Acuerdos y decisiones

1. No subir grabaciones de las reuniones al repositorio; solo transcripciones y actas.
2. Seguir el orden: página y base de datos → backend/API → integración del modelo CNN.
3. Evaluar presentar primero solo el reconocimiento de letras por cámara, sin la llamada completa.
4. Cada integrante investigará MediaPipe, TensorFlow/CNN y demás tecnologías del proyecto, y se pondrá en común.
5. Revisar qué elementos de los repositorios de referencia se pueden reutilizar, y citarlos con su licencia.
6. Mantener las actas como evidencia del proceso.

## Tareas y responsables

| Tarea | Responsable | Estado |
|---|---|---|
| Aceptar la invitación y obtener acceso de escritura al repositorio | Samuel Montenegro | Realizada en la reunión |
| Resolver el fallo de Live Share (versión de Visual Studio Code) | Samuel Montenegro | Pendiente |
| Hacer `push` del prototipo generado y agregar README con la estructura | Juan Pablo Mosquera | Pendiente |
| Investigar qué hacen MediaPipe, TensorFlow/CNN y el modelo usado | Ambos | Pendiente |
| Revisar repositorios de referencia: licencias y partes reutilizables | Ambos | Pendiente |
| Crear la reunión con enlace fijo en el calendario de Teams | [por definir] | Pendiente |
| Evaluar mencionar el uso de herramientas de IA en el documento | [por definir] | Pendiente |
| Preparar la presentación del segundo entregable | Ambos | Pendiente |

**Próxima reunión:** [por confirmar; se habló de la noche siguiente (13 de noviembre) para ver la presentación]

---

**Elaborada por:** [por definir]
**Revisada por:** [por definir]

## Evidencia

Captura del informe de asistencia de Microsoft Teams:

![Informe de asistencia de Teams del 12 de noviembre de 2026](Informes_de_asistencia/Asistencia_2026-11-12.jpeg)
