/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AITool, PilarROCAS } from "./types";

export const PILARES_ROCAS: PilarROCAS[] = [
  {
    id: "relevancia",
    name: "Relevancia",
    icon: "location_on",
    description: "Integración con el contexto regional de Nariño y la identidad institucional de Udenar.",
    tagline: "UDENAR / REGIONAL",
    surGlobalContext: "Uso de referentes locales de Pasto y el entorno andino para enraizar los ejercicios proyectuales."
  },
  {
    id: "objetivos",
    name: "Objetivos",
    icon: "adjust",
    description: "Desarrollo del Pensamiento Complejo aplicado al diseño arquitectónico y resolución técnica.",
    tagline: "PENSAMIENTO COMPLEJO",
    surGlobalContext: "Fomento de un análisis crítico que supere la mera visualización estética, profundizando en escalas estructurales."
  },
  {
    id: "cocreacion",
    name: "Co-creación",
    icon: "groups",
    description: "Fomento de Hábitos Digitales colaborativos mediante herramientas de modelado y gestión compartida.",
    tagline: "HÁBITOS DIGITALES",
    surGlobalContext: "Modelado conjunto transdisciplinar con herramientas que asisten el diseño participativo."
  },
  {
    id: "accesibilidad",
    name: "Accesibilidad",
    icon: "dataset",
    description: "Enfoque desde el Sur Global, optimizando el uso de datos y la democratización del conocimiento técnico.",
    tagline: "SUR GLOBAL / DATOS",
    surGlobalContext: "Respuestas y formatos llanos, livianos, aptos para conexiones con bajo ancho de banda o asíncronas."
  },
  {
    id: "sostenibilidad",
    name: "Sostenibilidad",
    icon: "nature_people",
    description: "Integración de la Ética profesional y el Bienestar docente en la carga académica digital.",
    tagline: "ÉTICA / BIENESTAR",
    surGlobalContext: "Firme compromiso con la soberanía tecnológica y el balance mental del docente andino."
  }
];

export const AI_TOOLS_CATALOG: AITool[] = [
  {
    id: "gpt4o",
    name: "GPT-4o",
    icon: "message-square",
    category: "Generación",
    rocasTag: "ROCAS: R, O, A",
    description: "Generación de contenido, redacción de ensayos y asistencia en investigación académica mediante modelos de lenguaje avanzados.",
    lowConnectivityInfo: "PDF liviano vía WhatsApp"
  },
  {
    id: "claude35",
    name: "Claude 3.5",
    icon: "brain-circuit",
    category: "Análisis",
    rocasTag: "ROCAS: O, C, A",
    description: "Análisis profundo de documentos, síntesis de textos complejos y razonamiento lógico-matemático para diseño estructural.",
    lowConnectivityInfo: "Resúmenes por e-mail (Texto)"
  },
  {
    id: "notebooklm",
    name: "NotebookLM",
    icon: "book-open",
    category: "Análisis",
    rocasTag: "ROCAS: R, O, S",
    description: "Gestión de conocimiento personalizada a partir de documentos de curso y fuentes bibliográficas locales.",
    lowConnectivityInfo: "Caché local de Moodle"
  },
  {
    id: "gamma",
    name: "Gamma",
    icon: "presentation",
    category: "Generación",
    rocasTag: "ROCAS: C, A",
    description: "Generación dinámica de presentaciones visuales y sitios web de portafolio para proyectos arquitectónicos.",
    lowConnectivityInfo: "Exportación PPT comprimida"
  },
  {
    id: "gradescope",
    name: "Gradescope",
    icon: "file-check",
    category: "Análisis",
    rocasTag: "ROCAS: O, C",
    description: "Evaluación escalable de exámenes de dibujo técnico y cálculos estructurales con retroalimentación asistida por IA.",
    lowConnectivityInfo: "Sincronización Offline"
  },
  {
    id: "turnitin",
    name: "Turnitin",
    icon: "shield-alert",
    category: "Análisis",
    rocasTag: "ROCAS: R, O",
    description: "Verificación de integridad académica y detección de similitudes en trabajos teóricos e históricos.",
    lowConnectivityInfo: "Reporte PDF Monocromático"
  }
];
