'use client'

import { useLayoutEffect, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { move } from './sequence'

interface Order {
  index: number
  count: number
  onMove: (to: number) => void
  dragging: boolean
  onDragStart: (event: DragEvent) => void
  onDragEnd: () => void
}

/**
 * An ordered list to rearrange with buttons (any device, keyboard) or by
 * dragging a handle with a mouse. Rows slide to their new place.
 */
export function SortableList<T extends { id: string }>({
  items,
  label,
  onReorder,
  children,
}: {
  items: T[]
  /** Read out after a move, for example "Avis Google : position 2 sur 3" */
  label: (item: T, index: number) => string
  onReorder: (items: T[]) => void
  children: (item: T, order: Order) => ReactNode
}) {
  const list = useRef<HTMLOListElement>(null)
  const tops = useRef(new Map<string, number>())
  const [drag, setDrag] = useState<{ id: string; order: T[] } | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const shown = drag?.order ?? items
  const orderKey = shown.map((item) => item.id).join()

  // Slide each row from where it was
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the order changes
  useLayoutEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    for (const row of Array.from(list.current?.children ?? []) as HTMLElement[]) {
      const id = row.dataset.id ?? ''
      const before = tops.current.get(id)
      const now = row.offsetTop
      if (before !== undefined && before !== now && !still) {
        row.animate([{ transform: `translateY(${before - now}px)` }, { transform: 'none' }], {
          duration: 220,
          easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
        })
      }
      tops.current.set(id, now)
    }
  }, [orderKey])

  /** The dragged row goes after every other row whose middle is above the pointer. */
  function onDragOver(event: DragEvent<HTMLOListElement>) {
    if (!drag) return
    event.preventDefault()
    const y = event.clientY - event.currentTarget.getBoundingClientRect().top
    // offsetTop ignores the sliding animation, unlike the painted position
    const others = (Array.from(event.currentTarget.children) as HTMLElement[]).filter((row) => row.dataset.id !== drag.id)
    const to = others.filter((row) => row.offsetTop + row.offsetHeight / 2 < y).length
    const from = drag.order.findIndex((item) => item.id === drag.id)
    if (to !== from) setDrag({ ...drag, order: move(drag.order, from, to) })
  }

  function commit(next: T[], id: string) {
    const index = next.findIndex((item) => item.id === id)
    const moved = next[index]
    if (moved) setAnnouncement(label(moved, index))
    onReorder(next)
  }

  return (
    <>
      <ol
        ref={list}
        className="relative space-y-3"
        onDragOver={onDragOver}
        onDrop={(event) => event.preventDefault()}
      >
        {shown.map((item, index) => (
          <li
            key={item.id}
            data-id={item.id}
          >
            {children(item, {
              index,
              count: shown.length,
              dragging: drag?.id === item.id,
              onMove: (to) => commit(move(items, index, to), item.id),
              onDragStart: (event) => {
                const row = event.currentTarget.closest('li')
                event.dataTransfer.effectAllowed = 'move'
                event.dataTransfer.setData('text/plain', item.id)
                if (row) event.dataTransfer.setDragImage(row, 20, 30)
                // Chrome cancels a drag whose element changes in the same frame
                setTimeout(() => setDrag({ id: item.id, order: items }), 0)
              },
              onDragEnd: () => {
                const next = drag?.order
                setDrag(null)
                if (next && next.some((other, i) => other.id !== items[i]?.id)) commit(next, item.id)
              },
            })}
          </li>
        ))}
      </ol>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  )
}
