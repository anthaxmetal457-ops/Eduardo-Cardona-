/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DecimaItem {
  id: string;
  title: string;
  author: string;
  topic: string;
  pillar: string;
  content: string;
  likes: number;
  date: string;
}

export interface AITool {
  id: string;
  name: string;
  icon: string;
  category: "Generación" | "Análisis" | "Visualización";
  rocasTag: string;
  description: string;
  lowConnectivityInfo: string;
}

export interface PilarROCAS {
  id: string;
  name: string;
  icon: string;
  description: string;
  tagline: string;
  surGlobalContext: string;
}

export interface DiagnosticAssessment {
  currentStep: number;
  answers: { [key: string]: number }; // score 1 to 5
  isCompleted: boolean;
}
