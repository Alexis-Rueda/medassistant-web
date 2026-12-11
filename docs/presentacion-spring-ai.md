# Presentación — Spring AI en medassistant

Guion visual de la demo. Este contenido se transcribe al array `SLIDES` del componente `demo/presentation`.

## Slide 1 — ¿Qué es Spring AI?

- Framework de Spring para construir aplicaciones con modelos de IA generativa.
- Proporciona abstracciones portables: cambiar de proveedor sin reescribir la app.
- Corre sobre Spring Boot: auto-configuración, perfiles, properties y beans como siempre.
- Beneficios: menos código de integración, consistencia con el ecosistema Spring, tests y seguridad heredados de la plataforma.
- En medassistant: Spring Boot 4.1.1 + Spring AI 2.0.1 + Java 21.

## Slide 2 — Concepto clave: ChatClient

- API fluente para conversar con cualquier modelo desde el backend.
- `chatClient.prompt().user("...").call().content()` — una sola forma de pedir respuestas.
- Mismo código funciona con Gemini, Ollama u otro proveedor (solo cambia la configuración).
- Se configura como bean: prompts por defecto, advisors y tools se inyectan una sola vez.

## Slide 3 — Concepto clave: Tools

- El modelo invoca funciones Java reales de la app mediante anotación `@Tool`.
- Spring AI gestiona el intercambio de mensajes: modelo pide ejecutar → la app ejecuta → devuelve el resultado.
- En medassistant: buscar turnos, reservar turnos, consultar pacientes, médicos y medicamentos.
- El modelo decide cuándo usar cada tool; no hay código if/else manual de enrutamiento.

## Slide 4 — Concepto clave: RAG

- Retrieval Augmented Generation: el modelo responde con tu documentación, no solo con su entrenamiento.
- Flujo: documentos → fragmentos → embeddings → vector store → búsqueda por similitud → contexto al prompt.
- Spring AI abstrae el vector store (Chroma en dev, pgvector en producción).
- En medassistant: el advisor `QuestionAnswerAdvisor` inyecta automáticamente la literatura relevante en cada pregunta.

## Slide 5 — Concepto clave: Memoria conversacional

- `ChatMemory` guarda el historial de la conversación por `CONVERSATION_ID`.
- `MessageWindowChatMemory` mantiene una ventana de mensajes con límite (evita prompts infinitos).
- `MessageChatMemoryAdvisor` gestiona la memoria en cada llamada del `ChatClient`.
- En medassistant: la memoria persiste en Postgres (`ChatMemoryRepository` JDBC) y un `MedicalAuditAdvisor` audita cada interacción.

## Slide 6 — System prompt y prompts por caso de uso

- El system prompt define rol, personalidad, reglas y límites del asistente antes de que el usuario escriba nada.
- En medassistant vive en `prompts/system-prompt.st`: persona de asistente médico, tono, formato y restricciones (no prescribir, derivar urgencias).
- Cada caso de uso tiene su propio template: `explain-condition`, `diagnosis-cot` (cadena de pensamiento), `symptom-analysis`, `consultation`, `routing-*`, `appointment-*`, `worker-*`.
- Ventaja: darle contexto al LLM sin ensuciar el mensaje del usuario — el modelo sabe quién es y qué debe responder en cualquier turno.
- Los prompts son código: se versionan, se revisan y se prueban como cualquier otro archivo; las variables se rellenan con `PromptTemplate`.
- Cambiar el tono o agregar una regla de negocio no toca la lógica Java: solo el `.st`.

## Slide 7 — Arquitectura de medassistant

- Frontend Angular 22 (señales, standalone) ↔ REST/SSE en `/api/v1/**` con Spring Boot.
- ChatController y AnalysisController construyen prompts y delegan en `ChatClient`.
- Capa de agentes: routing, cadena de reservas y orquestador con progreso en tiempo real (SSE).
- Tools sobre repositorios JPA: el modelo toca datos reales de forma controlada.
- Perfiles: `gemini`/`ollama` en dev (Chroma), `aws` en producción (Gemini + pgvector).

## Slide 8 — Spring AI vs resolverlo sin IA

- Sin IA: parseo manual de JSON del proveedor, reintentos y errores propios en cada punto de la app.
- Sin IA: cambiar de modelo implica reescribir llamadas HTTP, streaming y tools en todos los servicios.
- Sin IA: RAG, memoria y auditoría se implementan desde cero, sin piezas probadas.
- Con Spring AI: una abstracción cubre chat, streaming, tools, RAG y memoria.
- Con Spring AI: el código de negocio no conoce al proveedor; la integración es configuración.

## Slide 9 — Spring AI vs SDKs de cada proveedor

- SDK de proveedor (Google, OpenAI, Ollama...): el mejor soporte de sus features exclusivas.
- Pero: API distinta por proveedor, código atado a cada SDK, migraciones manuales.
- Spring AI: API única y portable; la misma app corre contra Gemini en la nube u Ollama local.
- Spring AI expone los features comunes y deja escapar a los específicos del proveedor cuando hacen falta.
- Estrategia en medassistant: abstracción por defecto, resolución de cliente por perfil/modelo cuando hay diferencias.

## Slide 10 — Chat vs Agent: ¿cuándo usar cada endpoint?

- `/api/v1/chat/**` = una sola llamada al LLM por request: llega el prompt, se aplica el template del endpoint, advisors de memoria y RAG, y vuelve la respuesta.
- Ideal para consultas directas: chatear, explicar una condición, analizar síntomas, diagnosticar con razonamiento.
- `/api/v1/agent/**` = el app orquesta un workflow de varios pasos LLM con estado en el servidor.
- Ejemplos: `routing` clasifica la intención y deriva a un prompt distinto; `chain/appointment` extrae datos, confirma o cancela la reserva; `orchestrator` lanza workers en paralelo (clínica + bibliografía) y sintetiza con progreso SSE.
- Diferencia clave: en chat el modelo responde; en agent el código controla el flujo, decide cuántas llamadas hacer y en qué orden.
- `open` es el punto medio: un agente libre que sí usa tools dentro de un workflow.

## Slide 11 — Tour de endpoints

- `POST /api/v1/chat` — chat con memoria (`/stream` para SSE, `/explain`, `/symptoms`, `/diagnose`, `/consult`).
- `POST /api/v1/analysis/**` — condition, conditions, symptoms, classify.
- `POST /api/v1/agent/**` — chain/appointment, routing, orchestrator (con `/progress` SSE), open.
- Todo bajo `/api/v1/**`: requiere token Keycloak con rol PATIENT o ADMIN.
- Fuera de la demo: endpoints `documents` y `mcp`.

## Slide 12 — Guion de demo en vivo

1. Abrir `/demo/presentation` (sin login) y recorrer estos slides.
2. Entrar a la app con Keycloak y abrir el chat.
3. Pregunta con memoria: "¿qué turnos tengo?" y luego "¿y el próximo?".
4. Activar un tool en vivo: reservar un turno con lenguaje natural.
5. Pregunta documental (RAG): consulta sobre un medicamento con fuente.
6. Cerrar con el flujo de análisis de síntomas y retomar los slides de cierre.
