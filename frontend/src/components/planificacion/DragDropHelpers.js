// src/components/planificacion/DragDropHelpers.js
import React from 'react';
import { useDraggable, useDroppable } from '@dnd-kit/core';

// Wrapper para hacer un trabajador arrastrable
// FIX: se eliminó el transform directo sobre el elemento.
//      Ahora el elemento original se vuelve invisible (opacity:0) al arrastrar,
//      y el visual flotante lo maneja <DragOverlay> en Calendario.js.
//      Se añadió la prop `trabalhador` y se pasa en `data` para que
//      DragOverlay sepa qué trabajador está siendo arrastrado.
export function DraggableTrabalhador({ id, trabalhador, children }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: id,
    data: { trabalhador }, // ← necesario para que handleDragStart lo lea
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        opacity: isDragging ? 0 : 1,        // ← oculta el original, NO mover con transform
        cursor: isDragging ? 'grabbing' : 'grab',
        touchAction: 'none',                // ← necesario para soporte táctil
      }}
      {...listeners}
      {...attributes}
    >
      {children}
    </div>
  );
}

// Wrapper para hacer una card de estação droppable
export function DroppableEstacao({ id, children }) {
  const { isOver, setNodeRef } = useDroppable({
    id: id,
  });

  const style = {
    outline: isOver ? '2px solid #1976d2' : 'none',
    outlineOffset: isOver ? '2px' : '0',
    transition: 'outline 0.2s ease',
  };

  return (
    <div ref={setNodeRef} style={style}>
      {children}
    </div>
  );
}