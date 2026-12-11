import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ThemeController } from '@shared/components/theme-controller/theme-controller';

interface Slide {
  id: number;
  title: string;
  body: string[];
}

const SLIDES: Slide[] = [
  {
    id: 1,
    title: '¿Qué es Spring AI y qué problema resuelve?',
    body: [
      'Framework oficial del ecosistema Spring para integrar modelos de IA generativa en backends Java/Spring Boot.',
      'Permite construir asistentes conversacionales capaces de entender lenguaje natural y ejecutar acciones reales del negocio.',
      'Ofrece una capa de abstracción estándar: cambias de modelo o proveedor editando properties, sin reescribir el código.',
      'Hereda la arquitectura que el equipo ya domina: auto-configuración, perfiles, inyección de dependencias y seguridad.',
    ],
  },
  {
    id: 2,
    title: 'Caso de uso: Un chat operativo para el sector financiero',
    body: [
      'Objetivo: pasar de un chat que solo "responde texto" a un copiloto operativo dentro de nuestra aplicación.',
      'Consultas en lenguaje natural: "Muéstrame las transacciones pendientes de la sucursal Norte entre el 1 y el 15 de este mes".',
      'Ejecución de acciones: "Autoriza la operación #8492" o "Rechaza los movimientos que superen el límite establecido".',
      'Spring AI actúa como puente seguro entre la intención del usuario y nuestros servicios, APIs o bases de datos.',
    ],
  },
  {
    id: 3,
    title: 'ChatClient: una sola interfaz para cualquier modelo',
    body: [
      'API fluente (chatClient.prompt().user(...).call().content()) que unifica la comunicación con el LLM.',
      'Independencia de proveedores: el mismo servicio Java funciona con Gemini, OpenAI, Azure o modelos locales (Ollama).',
      'Facilidad para cambiar de modelo: puedes usar un modelo ligero para consultas rápidas y uno más capaz para análisis complejos solo cambiando configuración o perfiles.',
      'Sin reescribir clientes HTTP ni adaptar formatos JSON distintos cada vez que evoluciona el mercado de modelos.',
    ],
  },
  {
    id: 4,
    title: 'Tools (@Tool): de conversar a ejecutar acciones financieras',
    body: [
      'Exponemos métodos Java de nuestros servicios como herramientas que el modelo puede invocar cuando las necesita.',
      'Ejemplo de lectura: consultarTransacciones(sucursal, fechaInicio, fechaFin) conectada a nuestros repositorios.',
      'Ejemplo de escritura: actualizarEstadoTransaccion(idOperacion, "AUTORIZADA" | "RECHAZADA") pasando por nuestras validaciones de negocio.',
      'Spring AI gestiona el ciclo completo: el LLM pide el dato o la acción, Java la ejecuta con permisos reales y devuelve el resultado.',
    ],
  },
  {
    id: 5,
    title: 'System Prompt: reglas, rol y restricciones por defecto',
    body: [
      'Define quién es el asistente, cómo debe responder y qué tiene estrictamente prohibido antes de cualquier mensaje del usuario.',
      'Permite fijar guardrails operativos: no inventar montos, exigir confirmación antes de rechazar operaciones o limitar respuestas al ámbito financiero.',
      'Se configura de forma global en el ChatClient como un archivo de plantilla (.st) versionado en el repositorio.',
      'Ventaja para el equipo: ajustar políticas o el tono del asistente no requiere modificar ni recompilar lógica Java.',
    ],
  },
  {
    id: 6,
    title: 'Prompts especializados y Agentes: sumando capacidades por flujo',
    body: [
      'Además del system prompt base, podemos crear prompts dedicados para tareas específicas sin contaminar el chat general.',
      'Ejemplo de flujo agente: un prompt clasifica la intención (consulta vs. autorización), otro valida reglas de riesgo y otro ejecuta la acción.',
      'Permite encadenar pasos controlados por nuestro código cuando una operación financiera requiere múltiples verificaciones.',
      'Mantiene responsabilidades separadas: cada prompt tiene un objetivo claro, fácil de probar y mantener.',
    ],
  },
  {
    id: 7,
    title: 'RAG: darle contexto real de nuestro negocio al modelo',
    body: [
      'Los LLMs públicos no conocen nuestras políticas internas, manuales de sucursales ni límites de autorización.',
      'Con Retrieval Augmented Generation (RAG), indexamos documentación interna en un vector store (ej. pgvector).',
      'Ante cada consulta, Spring AI recupera automáticamente las reglas relevantes y las inyecta en el contexto del prompt.',
      'Resultado: el asistente responde y actúa alineado a la normativa vigente de la empresa, reduciendo alucinaciones.',
    ],
  },
  {
    id: 8,
    title: 'ChatMemory: conversaciones fluidas y con seguimiento',
    body: [
      'Mantiene el historial de la sesión identificado por usuario o conversación (CONVERSATION_ID).',
      'Permite interacciones naturales en varios turnos: "Lista las transacciones de ayer en Centro" -> "Autoriza las dos primeras".',
      'Controla la ventana de mensajes para optimizar costos de tokens y latencia, con opción de persistir el historial en base de datos.',
      'El desarrollador no tiene que armar ni concatenar arreglos de mensajes manualmente en cada endpoint.',
    ],
  },
  {
    id: 9,
    title: 'Spring AI vs. usar SDKs individuales por proveedor',
    body: [
      'Usar los SDKs nativos (Google, OpenAI, Anthropic, etc.) acopla el código de negocio a las clases y convenciones de un solo fabricante.',
      'Migrar de proveedor o soportar dos modelos en paralelo obliga a mantener adaptadores y lógica duplicada.',
      'Con Spring AI: escribimos contra una API única y portable, pero conservamos acceso a opciones específicas del proveedor cuando hacen falta.',
      'Ideal para equipos empresariales: protege la inversión en desarrollo frente a cambios de precios, políticas o disponibilidad de modelos.',
    ],
  },
  {
    id: 10,
    title: 'Flujo completo en acción (Ejemplo de punta a punta)',
    body: [
      '1. Usuario pide: "Revisa los retiros pendientes de hoy en sucursal Sur y autoriza los menores a $5,000".',
      '2. ChatMemory recupera el contexto de la sesión y el System Prompt aplica las restricciones de seguridad.',
      '3. El modelo invoca la @Tool de consulta de transacciones filtrando por fecha y sucursal.',
      '4. RAG aporta la política de límites vigente; el agente/flujo ejecuta la @Tool de autorización y confirma el resultado al usuario.',
    ],
  },
];

@Component({
  selector: 'app-presentation-page',
  imports: [ThemeController],
  templateUrl: './presentation-page.html',
  styleUrl: './presentation-page.css',
})
export class PresentationPage {
  private readonly destroyRef = inject(DestroyRef);

  protected readonly slides = SLIDES;
  protected readonly currentIndex = signal(0);
  protected readonly currentSlide = computed(() => SLIDES[this.currentIndex()]);
  protected readonly isFirst = computed(() => this.currentIndex() === 0);
  protected readonly isLast = computed(() => this.currentIndex() === SLIDES.length - 1);

  constructor() {
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') this.next();
      if (event.key === 'ArrowLeft') this.previous();
    };

    window.addEventListener('keydown', onKeydown);
    this.destroyRef.onDestroy(() => window.removeEventListener('keydown', onKeydown));
  }

  protected next(): void {
    this.currentIndex.update((index) => Math.min(index + 1, SLIDES.length - 1));
  }

  protected previous(): void {
    this.currentIndex.update((index) => Math.max(index - 1, 0));
  }
}
