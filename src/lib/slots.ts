// Sections reserve space for the Shinigami with <ShinigamiSlot/>. The fixed WebGL
// layer reads these rects each frame and glides the character into whichever slot
// is most visible, so he never covers text: the layout already made room for him.

export type SlotMode = 'hero' | 'perch'

export type Slot = {
  id: string
  el: HTMLElement
  mode: SlotMode
  priority: number
}

export const slots = new Map<string, Slot>()

export function registerSlot(s: Slot) {
  slots.set(s.id, s)
  return () => {
    if (slots.get(s.id)?.el === s.el) slots.delete(s.id)
  }
}
