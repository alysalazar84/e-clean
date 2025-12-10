// src/components/planificacion/DragDropHelpers.js
import React from 'react';
import { useDraggable, useDroppable } from '@dnd-kit/core';

// Wrapper para hacer un trabajador arrastrable
export function DraggableTrabalhador({ id, children }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: id,
  });

  const style = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    opacity: isDragging ? 0.5 : 1,
    cursor: isDragging ? 'grabbing' : 'grab',
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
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