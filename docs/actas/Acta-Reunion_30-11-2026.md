# ACTA DE REUNIÓN N.º [6]

**Proyecto:** Copiloto para la Inclusión: asistente virtual bidireccional de Lengua de Señas Colombiana (LSC)

**Fecha:** 30 de noviembre de 2026
**Hora de inicio:** 20:39  **Hora de finalización:** 00:26 (1 de diciembre)
**Duración:** 3 h 47 min (según el informe de asistencia de Microsoft Teams)
**Medio:** Microsoft Teams

## Asistentes

| Nombre | Correo institucional | Primera unión |
|---|---|---|
| Juan Pablo Mosquera Hinestroza | juanpablomosquera@estudiante.uniajc.edu.co | 8:39 p. m. |
| Samuel David Montenegro Gómez | sdmontenegro@estudiante.uniajc.edu.co | 8:41 p. m. |

Asistieron 2 integrantes. Promedio de tiempo de asistencia: 3 h 45 min.

## Objetivo de la reunión

Revisar y corregir el documento «Entregables del tercer corte» (Sprints 4 a 9) antes de su entrega: verificar el estado de cada elemento (Hecho o Parcial), el cálculo del alcance, la evidencia de código versionado y las pantallas del prototipo.

## Temas tratados

1. **Revisión del documento sección por sección.** Samuel leyó el documento en voz alta y se contrastó con el repositorio: resumen de cumplimiento, criterio de estado, Sprint Goal, Sprint Backlog, cálculo del alcance previsto, código versionado, tablero, pantallas, integración con la base de datos y calidad. Se verificó que el Sprint Goal corresponde al numeral 3.12.1 del documento principal y se eliminó un texto que había quedado como comentario. Se observó que el documento principal habla de «avatar» sin precisar si es 2D o 3D [por confirmar si se ajusta].

2. **Apoyo de asistentes de IA.** Se usaron Claude y Codex para detectar inconsistencias y corregir tablas. A Claude se le entregó el repositorio como archivo comprimido porque a Samuel no le conectó su cuenta de GitHub. Entre los errores señalados estaba que la Tabla 54 y el texto de 2.3 no coincidían con la Tabla 51 del documento principal (por ejemplo, 10 pantallas previstas frente a 7, y una suma de 68 en lugar de 65).

3. **Estado de los elementos (Hecho / Parcial).** Se discutió que la revisión automática marcaba como parciales elementos que el equipo considera hechos (por ejemplo, «Repositorio y prueba base» y la elección de dispositivo). Se revisó el avatar 3D, que se dejó como hecho. Se dejaron como parciales el entrenamiento del modelo (el entrenamiento continúa) y la carga de muestras, porque el conjunto de datos solo tiene el abecedario y no palabras. Con eso quedaron 2 elementos parciales (TE-05 y HU-13, 18 puntos) y 77 puntos hechos de 95.

4. **Alcance del reconocimiento.** Se aclaró que el modelo solo reconoce las letras de seña estática; las que faltan son letras con movimiento. Se señaló que los datasets usados todavía no están referenciados en el documento.

5. **Pruebas en vivo con pantalla compartida.** Se observó que en la preparación de dispositivos el flujo se queda esperando la mano antes de permitir iniciar la conversación. También se vio un parpadeo del modelo 3D anterior al iniciar la alineación del avatar, que Samuel ya había enviado a corregir con Codex. El avatar se vio con pocos cuadros por segundo en la transmisión [por confirmar si es de la videollamada].

6. **Pantallas y wireframes.** Se acordó mostrar las pantallas implementadas que no tienen wireframe (Inicio, Cómo funciona, Nosotros y Privacidad) con sus capturas. Se discutió si poner 10 de 10 pantallas en la Tabla 54 [por confirmar: la Tabla 51 del documento principal prevé 7]. Samuel retiró del documento el cuestionario de usabilidad, por no contar con él en ese momento [por confirmar].

7. **Tablero.** Se vio que la Tabla 57 debía mostrar también los elementos por hacer. Falta definir dónde está el tablero (se mencionó Miro) y pegar su enlace.

8. **Commits y coautoría.** Hubo problemas con Live Share en Visual Studio Code (Samuel no pudo entrar a la sesión de Juan Pablo desde el escritorio; desde la versión web sí). Se acordó que Samuel hiciera el commit con Juan Pablo como coautor, y así se hizo (commit `daf661f`, catálogo público). Se acordó no hacer más commits mientras se cierra el documento, para evitar conflictos. Se observó que el `git log` desde el 1 de noviembre no incluye los commits de Juan Pablo, que son de octubre.

9. **Verificación técnica.** Codex realizó cambios para alinear las operaciones que exige `verificar_integracion.py` con la API [por confirmar]. Falta confirmar la ejecución de `npm test` y de `verificar_integracion.py`.

## Acuerdos y decisiones

1. Mantener como únicos elementos parciales TE-05 (entrenamiento del modelo) y HU-13 (carga de muestras), con 77 puntos hechos y 18 parciales.
2. Incluir en el documento las pantallas sin wireframe, con su captura.
3. Anexar el historial de commits como evidencia de código versionado.
4. No hacer más commits hasta cerrar el documento, para evitar conflictos.
5. Pasar las correcciones finales al Word y entregar el documento al día siguiente (1 de diciembre).

## Tareas y responsables

| Tarea | Responsable | Estado |
|---|---|---|
| Corregir las tablas del documento con Codex | Samuel Montenegro | En curso |
| Generar el documento corregido en Word | Juan Pablo Mosquera | En curso |
| Corregir la Tabla 54 con la Tabla 51 (7 de 10 pantallas, 65 de 85) | Ambos | Pendiente |
| Definir dónde está el tablero y pegar su enlace en la sección 3.2 | [por definir] | Pendiente |
| Agregar las capturas de las pantallas sin wireframe | [por definir] | Pendiente |
| Citar los datasets en la bibliografía del documento | [por definir] | Pendiente |
| Ejecutar `npm test` y `verificar_integracion.py` y registrar el resultado | [por definir] | Pendiente |
| Corregir el parpadeo del modelo 3D y el bloqueo en la preparación de dispositivos | Samuel Montenegro | Pendiente |
| Entregar el documento | Ambos | Pendiente (1 de diciembre) |

**Próxima reunión:** [fecha y hora por definir]

---

**Elaborada por:** [completar]
**Revisada por:** [completar]

## Evidencia

Captura del informe de asistencia de Microsoft Teams:

![Informe de asistencia de Teams del 30 de noviembre de 2026](Informes_de_asistencia/Asistencia_2026-11-30.jpeg)
