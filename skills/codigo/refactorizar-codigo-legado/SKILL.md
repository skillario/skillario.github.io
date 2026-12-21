---
name: refactorizar-codigo-legado
description: "Refactoriza código heredado sin cambiar lo que hace: primero lo mapea sin tocarlo, después fija su comportamiento con tests de caracterización y luego lo mejora en pasos pequeños, pasando los tests en cada uno. Úsala cuando el usuario pida limpiar, ordenar, modernizar o refactorizar código existente, sobre todo si no tiene tests. No la uses para añadir funciones nuevas ni para arreglar un fallo concreto: los fallos que encuentres se apuntan aparte."
---

# Refactorizar código heredado sin romperlo

La regla que manda sobre todas: **el comportamiento observable no cambia**. Mismas salidas, mismos efectos secundarios, mismos errores, misma firma pública. Si algo parece un fallo, se documenta; no se arregla dentro de la refactorización.

## 1. Mapa (sin editar nada)
- Lee los archivos del alcance y los que los usan (busca cada función pública en todo el repositorio).
- Escribe en 10 líneas como máximo: qué hace, quién lo llama, qué estado global lee o modifica, qué escribe fuera (archivos, red, base de datos, logs) y qué partes son frágiles.
- Si el repositorio tiene cambios sin guardar, para y pide que se haga commit antes de seguir.
- Comprueba que no has cambiado nada: `git status` debe salir limpio.

## 2. Red de seguridad
- Si ya hay tests que cubren el código, ejecútalos y anota el resultado.
- Si no los hay, escribe tests de caracterización: llaman al código con entradas variadas y guardan lo que devuelve hoy, aunque parezca raro.
- Incluye siempre: valores límite (0, negativos, vacío, el umbral exacto de cada `if`), tipos inesperados que el código acepte (1 en lugar de True, cadenas, None) y el estado global antes y después.
- Ejecuta los tests contra el código original: tienen que pasar antes de tocar nada.

## 3. Plan
- Pasos pequeños: un cambio por paso (renombrar, extraer función, quitar duplicado, poner nombre a un número mágico).
- Para cada paso, di qué gana y qué riesgo tiene.
- Si trabajas con un agente que edita archivos, enseña el plan y espera el visto bueno antes del primer cambio.

## 4. Ejecución
- Un paso, tests, siguiente paso. Si un test falla, deshaz ese paso; no ajustes el test para que pase.
- No cambies firmas públicas, nombres exportados, formatos de salida ni mensajes de log, salvo que el usuario lo pida.
- No añadas dependencias nuevas.
- No borres código que parezca muerto sin demostrar que nadie lo usa (búsqueda en el repositorio, también en plantillas y configuración).
- No reformatees archivos enteros: el diff debe contener solo los cambios del plan.

## 5. Fallos encontrados
- Cada sospecha de fallo va a una lista aparte con: dónde está, qué hace hoy, qué debería hacer según el usuario o la documentación, y el test que lo demuestra.
- Propón el arreglo como un cambio separado, después de la refactorización, con su propio test.

## 6. Informe final
1. Qué cambió, paso a paso, en una línea cada uno.
2. Resultado de los tests antes y después.
3. Antes y después: líneas, número de funciones y la función más larga.
4. Fallos encontrados (punto 5), sin arreglar.
5. Lo que no se ha tocado y por qué.
