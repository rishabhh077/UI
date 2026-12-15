import { useEffect, useRef } from 'react'
import { registerSlot, type SlotMode } from '../../lib/slots'

type Props = {
  id: string
  mode?: SlotMode
  priority?: number
  className?: string
}

/** An empty, layout-reserving box the Shinigami flies into when it is on screen. */
export default function ShinigamiSlot({ id, mode = 'perch', priority = 0, className = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!ref.current) return
    return registerSlot({ id, el: ref.current, mode, priority })
  }, [id, mode, priority])
  return <div ref={ref} aria-hidden="true" data-shinigami-slot={id} className={className} />
}
