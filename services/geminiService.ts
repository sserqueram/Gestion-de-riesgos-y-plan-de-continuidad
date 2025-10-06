// Fix: Import `RiskStatus` to resolve reference error.
import { SuggestedRisk, RiskDimension, SuggestedActionPlan, Risk, RiskStatus } from '../types';

// This is a mock service. In a real application, this would make a call
// to a Firebase Cloud Function which in turn calls the Gemini API.
export const generateRisksWithAI = async (prompt: string): Promise<SuggestedRisk[]> => {
  console.log('Calling AI service with prompt:', prompt);

  // Simulate API latency
  await new Promise(resolve => setTimeout(resolve, 1500));

  // Mock response based on prompt keywords
  if (prompt.toLowerCase().includes('lanzar')) {
    return [
      {
        name: 'Desajuste del Producto con el Mercado',
        dimension: RiskDimension.Strategic,
        probability: 4,
        impact: 5,
        justification: 'Es posible que el nuevo producto no satisfaga las necesidades del mercado objetivo, lo que conducirá a una baja adopción y ventas.',
      },
      {
        name: 'Problemas de Escalabilidad Técnica',
        dimension: RiskDimension.Technological,
        probability: 3,
        impact: 4,
        justification: 'La infraestructura podría no soportar la carga de usuarios después del lanzamiento, causando caídas y una mala experiencia de usuario.',
      },
      {
        name: 'Ineficacia de la Campaña de Marketing',
        dimension: RiskDimension.Reputational,
        probability: 3,
        impact: 3,
        justification: 'La campaña de lanzamiento al mercado podría no llegar a la audiencia objetivo o no comunicar la propuesta de valor de manera efectiva.',
      },
    ];
  }
  
  return [
      {
        name: 'Alcance del Proyecto Poco Claro',
        dimension: RiskDimension.Operational,
        probability: 4,
        impact: 4,
        justification: 'Los objetivos del proyecto definidos vagamente pueden llevar a un alcance descontrolado, sobrecostos y incumplimiento de plazos.',
      },
      {
        name: 'Conflicto de Asignación de Recursos',
        dimension: RiskDimension.HR,
        probability: 3,
        impact: 3,
        justification: 'El proyecto puede competir por personal clave con otras iniciativas empresariales, causando retrasos y fricciones.',
      },
  ];
};

export const generateActionPlanWithAI = async (risk: Partial<Risk>): Promise<SuggestedActionPlan> => {
    console.log('Generating contextual action plan for risk:', risk.name);
    await new Promise(resolve => setTimeout(resolve, 1500));

    const riskName = risk.name?.toLowerCase() || '';
    let objective = `Mitigar el riesgo de "${risk.name}" asegurando la continuidad y minimizando el impacto.`;
    let tasks: string[] = [];

    if (riskName.includes('suministro') || riskName.includes('estacionalidad')) {
        objective = `Asegurar el suministro continuo de materia prima (aguacate) durante todo el año para evitar paradas de producción.`;
        tasks = [
            "Diversificar la base de proveedores, buscando agricultores en diferentes regiones geográficas con ciclos de cosecha complementarios.",
            "Establecer contratos de compra a largo plazo con precios fijos para el 50% del volumen anual requerido.",
            "Implementar un sistema de inventario de seguridad para materia prima crítica, como pulpa de aguacate congelada.",
            "Desarrollar un plan de producción flexible que pueda adaptarse a fluctuaciones menores en la disponibilidad de materia prima."
        ];
    } else if (riskName.includes('calidad') || riskName.includes('contaminación')) {
        objective = `Garantizar que el 100% del producto final cumpla con las normativas sanitarias y los estándares de calidad internos.`;
        tasks = [
            "Realizar auditorías HACCP mensuales en todas las líneas de producción.",
            "Implementar un sistema de trazabilidad por lote desde la recepción de la materia prima hasta el despacho del producto final.",
            "Capacitar a todo el personal operativo en Buenas Prácticas de Manufactura (BPM) de forma semestral.",
            "Establecer un protocolo de liberación de lotes que requiera aprobación del laboratorio de calidad antes del envío."
        ];
    } else if (riskName.includes('reputacional') || riskName.includes('marca')) {
        objective = `Proteger y fortalecer la reputación de la marca SmartCooking frente a posibles crisis.`;
        tasks = [
            "Crear un manual de gestión de crisis de comunicación que incluya portavoces designados y plantillas de comunicados.",
            "Monitorear activamente las redes sociales y los medios de comunicación en busca de menciones de la marca.",
            "Establecer un programa de transparencia con los consumidores, publicando los resultados de los análisis de calidad en el sitio web.",
            "Obtener certificaciones de sostenibilidad y comercio justo para respaldar las afirmaciones de marketing."
        ];
    } else { // Generic fallback, but better than before
        objective = `Desarrollar e implementar un plan robusto para controlar el riesgo de "${risk.name}".`;
        tasks = [
            `Identificar las causas raíz específicas que contribuyen al riesgo de "${riskName}".`,
            "Evaluar la efectividad de los controles actuales y proponer mejoras cuantificables.",
            "Asignar responsabilidades claras para la ejecución y monitoreo de los nuevos controles.",
            "Establecer KPIs para medir la reducción del nivel de riesgo a lo largo del tiempo."
        ];
    }

    return { objective, tasks };
};

export const generateBCPWithAI = async (risks: Risk[]): Promise<string> => {
    console.log('Generating BCP based on top risks...');
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    const topRisks = risks.filter(r => r.status !== RiskStatus.Closed).sort((a,b) => b.score - a.score).slice(0, 5).map(r => r.name).join(', ');

    return `
# Plan de Continuidad del Negocio (BCP) - SmartCooking S.A.S.

## 1. Introducción
Este documento describe los procedimientos para la recuperación de procesos de negocio críticos después de una interrupción. El objetivo es minimizar el impacto operativo y financiero, asegurando una recuperación ordenada y oportuna. Este plan considera los siguientes riesgos prioritarios: ${topRisks}.

## 2. Procesos Críticos del Negocio

| Proceso Crítico | RTO (Tiempo Objetivo de Recuperación) | RPO (Punto Objetivo de Recuperación) | Impacto de la Interrupción |
|---|---|---|---|
| **Recepción y Almacenamiento de Materia Prima** | 24 horas | 12 horas (datos de inventario) | Detención de la producción, incumplimiento a proveedores. |
| **Extracción y Prensado de Aceite** | 48 horas | 4 horas (parámetros de calidad) | Incapacidad para producir, pérdida de producto en proceso. |
| **Envasado y Etiquetado** | 72 horas | 8 horas (datos de lote) | Incumplimiento de pedidos de marca propia y B2B. |
| **Logística y Despacho** | 12 horas | 24 horas (órdenes de compra) | Retrasos en entregas, penalizaciones contractuales. |
| **Facturación y Cobranza** | 5 días | 1 día (datos financieros) | Impacto en el flujo de caja, problemas de liquidez. |

## 3. Estrategias de Recuperación

### 3.1. Interrupción de Suministro (Riesgo: Estacionalidad, Plagas)
- **Activación:** Alerta de proveedor sobre una reducción del 50% o más en la entrega semanal.
- **Acciones Inmediatas:**
    1. Contactar proveedores alternativos pre-calificados en otras regiones.
    2. Evaluar el uso de inventario de seguridad de materia prima congelada.
    3. Comunicarse con clientes clave (B2B) para gestionar expectativas y renegociar plazos de entrega si es necesario.
- **Recursos:** Lista de contactos de proveedores alternativos, stock de seguridad.

### 3.2. Fallo de Equipo Crítico (Riesgo: Avería de Prensa)
- **Activación:** Parada no planificada del equipo de extracción por más de 4 horas.
- **Acciones Inmediatas:**
    1. El equipo de mantenimiento interno realiza el diagnóstico inicial.
    2. Si no se puede resolver en 2 horas, contactar al soporte técnico del fabricante.
    3. Activar el acuerdo con la planta de maquila externa para procesar la materia prima urgente.
- **Recursos:** Contrato de soporte técnico, stock de repuestos críticos, acuerdo de maquila.

### 3.3. Crisis Reputacional (Riesgo: Contaminación, Greenwashing)
- **Activación:** Notificación de autoridad sanitaria o publicación negativa viral en redes sociales.
- **Acciones Inmediatas:**
    1. Activar el comité de crisis (Gerente General, Jefe de Calidad, Jefe de Marketing).
    2. Emitir un comunicado de prensa inicial, mostrando transparencia y compromiso.
    3. Iniciar la trazabilidad del lote afectado y retirarlo si es necesario.
    4. Gestionar la comunicación directa con clientes B2B y distribuidores.
- **Recursos:** Plan de comunicación de crisis, base de datos de contactos de medios, sistema de trazabilidad.

## 4. Revisión del Plan
Este BCP debe ser revisado y actualizado anualmente, o después de cualquier incidente significativo, para asegurar su validez y eficacia.
    `;
};

/**
 * Enriches partial risk data using a simulated AI call.
 * It corrects spelling, generates a description, and suggests risk levels.
 */
export const completeRiskDataWithAI = async (riskName: string): Promise<{
    name: string;
    description: string;
    dimension: RiskDimension;
    probability: number;
    impact: number;
}> => {
    console.log(`Calling AI to complete data for: "${riskName}"`);
    await new Promise(resolve => setTimeout(resolve, 1200));

    // Mock response: Corrects spelling and enriches data
    const correctedName = riskName.replace(/riesto/gi, 'riesgo').replace(/lgoistico/gi, 'logístico').replace(/producion/gi, 'producción');
    
    let result = {
        name: correctedName,
        description: `Análisis detallado del riesgo de ${correctedName.toLowerCase()} y su posible efecto en las operaciones generales de la empresa.`,
        dimension: RiskDimension.Strategic,
        probability: 3,
        impact: 3,
    };

    if (correctedName.toLowerCase().includes('logístico') || correctedName.toLowerCase().includes('transporte')) {
        result = {
            name: 'Riesgo en la Cadena de Suministro Logístico',
            description: 'Posibles interrupciones en el transporte y la logística que afectan la entrega de materia prima y la distribución de productos terminados.',
            dimension: RiskDimension.Operational,
            probability: 4,
            impact: 4,
        };
    } else if (correctedName.toLowerCase().includes('calidad') || correctedName.toLowerCase().includes('producción')) {
        result = {
            name: 'Riesgo de Control de Calidad del Producto',
            description: 'Fallas en el control de calidad que podrían llevar a la producción de aceite por debajo de los estándares, afectando la reputación.',
            dimension: RiskDimension.Reputational,
            probability: 2,
            impact: 5,
        };
    }
    
    console.log('AI response:', result);
    return result;
};
