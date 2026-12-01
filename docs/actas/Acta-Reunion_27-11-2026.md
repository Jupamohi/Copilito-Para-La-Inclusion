# ACTA DE REUNIÓN N.º [5]

**Proyecto:** Copiloto para la Inclusión: asistente virtual bidireccional de Lengua de Señas Colombiana (LSC)

**Fecha:** 27 de noviembre de 2026
**Hora de inicio:** 21:05  **Hora de finalización:** 00:27 (28 de noviembre)
**Duración:** 3 h 22 min (según el informe de asistencia de Microsoft Teams)
**Medio:** Microsoft Teams

## Asistentes

| Nombre | Correo institucional | Primera unión |
|---|---|---|
| Juan Pablo Mosquera Hinestroza | juanpablomosquera@estudiante.uniajc.edu.co | 9:05 p. m. |
| Samuel David Montenegro Gómez | sdmontenegro@estudiante.uniajc.edu.co | 9:06 p. m. |

Asistieron 2 integrantes. Promedio de tiempo de asistencia: 3 h 21 min.

## Objetivo de la reunión

Definir cómo se va a reconocer la seña (MediaPipe + modelo de IA), seleccionar los datasets de LSC disponibles, entrenar una primera versión del modelo CNN e integrarla al Copiloto para hacer las primeras pruebas.

## Temas tratados

1. **Flujo de reconocimiento de la seña.** Se revisó la secuencia: MediaPipe extrae las coordenadas de la mano → preparación y normalización de los puntos → modelo de inteligencia artificial → clasificación de la seña. Cada mano aporta 21 puntos con 3 coordenadas, es decir, 63 valores por mano. Se revisó que el documento principal no emplee la expresión «63 vectores por mano» y se confirmó que no hay que corregirlo. También se repasó la normalización de las coordenadas respecto a un punto y una distancia de referencia.

2. **Comparar contra imágenes o contra un modelo entrenado.** Se descartó consultar las imágenes de la base de datos en cada reconocimiento, porque obligaría a extraer coordenadas dos veces (la de la persona y la de cada imagen guardada). Lo adecuado es que el modelo reciba las coordenadas ya extraídas y las clasifique.

3. **Consulta a asistentes de IA sobre el tipo de modelo.** Se les preguntó qué modelo podría servir. Sugirieron modelos locales (Ollama) y un modelo que interpreta imágenes. Se discutió además la opción de describir cada seña en lenguaje natural (dedos extendidos, palma, movimiento). Juan Pablo expuso que un modelo que ve imágenes sería más fácil, pero más pesado y complejo, y que el modelo debe cargarse en el equipo de quien use el Copiloto, por lo que conviene que sea breve y liviano (equipos de bajos recursos).

4. **Elección del framework.** Se mantuvo lo planteado en el documento: red neuronal convolucional (CNN) con TensorFlow y Keras. Juan Pablo aclaró que estas librerías entregan un modelo «en blanco» que debe entrenarse desde cero, y que esto es lo que lo mantiene ligero. El entrenamiento se hace una sola vez y genera un archivo `.keras`, que es el que se lleva a la carpeta del Copiloto.

5. **Datasets de LSC.** Samuel encontró y descargó dos opciones:
   - Una colección de imágenes del alfabeto de LSC (unas 200 imágenes por letra, más de 35 000 en total), con descripción en inglés. Fue la que se usó.
   - El dataset LSC54: series temporales de 54 señas dinámicas con coordenadas 3D extraídas con MediaPipe de rostro, torso y manos, grabado con 22 participantes. Pesa unos 52 GB (hay otra versión de unos 10 GB). Se discutió que incluye cara y cuerpo, lo que añade información innecesaria para el alcance actual, y que las posiciones no serían exactas entre personas, por lo que aun con este dataset se necesita un modelo que generalice. No se usó en esta reunión.
   - Se comentó que ambos datasets deben citarse en la bibliografía del documento.

6. **Dónde guardar dataset y modelo.** El dataset es pesado y no se sube al repositorio. Se entrena en una carpeta o proyecto aparte; allí se genera el `.keras`, y solo ese archivo se copia a la carpeta del Copiloto. Una vez entrenado, el dataset ya no es necesario en el proyecto.

7. **Entrenamiento de la primera versión.** El portátil de Juan Pablo no soportó la instalación y el entrenamiento local (TensorFlow y sus dependencias pesan más de 1 GB), así que se entrenó en Google Colab. Resultados:
   - MediaPipe no detectó la mano en todas las imágenes: por ejemplo, 46 de 200 en la letra A y 70 de 200 en la C. Se usaron aproximadamente 2 500 de unas 4 000 muestras procesadas.
   - La primera versión alcanzó cerca de **87 % de precisión** en entrenamiento.
   - Las letras más débiles fueron **C, M y O**, que son también las que MediaPipe detecta con menos facilidad.
   - Se acordó tomarla como versión preliminar, solo para probar el funcionamiento.

8. **Integración al Copiloto y verificación.** Samuel instaló el modelo en el proyecto local y preparó un adaptador con FastAPI para que el Copiloto lo use. La verificación con muestras del dataset mostró que:
   - El orden alfabético de las carpetas coincide con las salidas del modelo.
   - La preparación que mejor funcionó fue la del propio Copiloto (centrado en la muñeca y escala ajustada).
   - Acertó 318 de 399 fotos de comprobación. Con umbral de confianza de 0,80 aceptó 286 y acertó 261.
   - Son fotos del mismo conjunto de entrenamiento, por lo que aún falta medir el desempeño con señas nuevas frente a la cámara.

9. **Prueba en vivo con cámara.** El modelo reconoció algunas letras (por ejemplo la B y la L en ciertos intentos) y falló en otras (como la T), con resultados sensibles a la posición y a la mano usada (se observó mejor respuesta con la derecha) y al entorno. Se interpretó como falta de entrenamiento y de variedad de muestras.

10. **Idea de aprendizaje a partir de la retroalimentación.** Samuel propuso un botón para que el usuario confirme si la seña detectada es correcta y el modelo aprenda. Juan Pablo señaló que eso implicaría generar y distribuir un nuevo `.keras`, y se concluyó que por ahora no es viable; queda solo como idea.

11. **Actas de reunión.** Se acordó elaborar las actas en formato Markdown. Samuel quedó con actas pendientes por redactar; esta es la primera en ese formato.

## Acuerdos y decisiones

1. El reconocimiento se hará con MediaPipe (coordenadas) más una CNN con TensorFlow/Keras, sin modelos de visión ni de lenguaje por su peso.
2. El modelo debe ser liviano y ejecutarse en el equipo de quien use el Copiloto.
3. El entrenamiento se hace en un proyecto aparte; al Copiloto solo se lleva el archivo `.keras`, y el dataset no se sube al repositorio.
4. Se toma como válida la primera versión del modelo (≈ 87 % en entrenamiento) únicamente como versión preliminar para pruebas.
5. Los datasets usados se citarán en la bibliografía del documento.
6. Las actas se elaboran en formato Markdown.

## Tareas y responsables

| Tarea | Responsable | Estado |
|---|---|---|
| Entrenar la primera versión del modelo CNN en Google Colab | Juan Pablo Mosquera | Realizada en la reunión |
| Integrar el modelo al Copiloto local y crear el adaptador FastAPI | Samuel Montenegro | Realizada en la reunión |
| Verificar el modelo con muestras del dataset (318/399 aciertos) | Samuel Montenegro | Realizada en la reunión |
| Probar el reconocimiento en vivo con cámara | Samuel Montenegro | En curso |
| Mejorar el modelo (letras C, M y O, más muestras, variedad de posiciones, fondos y mano usada) | [por definir] | Pendiente |
| Medir el desempeño con señas nuevas frente a la cámara | Ambos | Pendiente |
| Decidir si se usa el dataset LSC54 (señas dinámicas) | [por definir] | Pendiente |
| Agregar los datasets a la bibliografía del documento | [por definir] | Pendiente |
| Redactar las actas pendientes en Markdown | Samuel Montenegro | Pendiente |

**Próxima reunión:** [fecha y hora por definir]

---

**Elaborada por:** Samuel David Montenegro Gómez
**Revisada por:** Juan Pablo Mosquera Hinestroza

## Evidencia

Captura del informe de asistencia de Microsoft Teams:

![Informe de asistencia de Teams del 27 de noviembre de 2026](Informes_de_asistencia/Asistencia_2026-11-27.jpeg)
