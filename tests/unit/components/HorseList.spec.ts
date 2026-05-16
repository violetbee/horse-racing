import { describe, expect, it, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import HorseList from '@/components/HorseList.vue'
import { useHorsesStore } from '@/stores/horses'
import { TOTAL_HORSES } from '@/constants/race'

describe('HorseList.vue', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('shows the empty hint when no horses are generated', () => {
    const wrapper = mount(HorseList)
    expect(wrapper.text()).toContain('No horses yet')
  })

  it('renders one row per horse', () => {
    const horses = useHorsesStore()
    horses.generateHorses()
    const wrapper = mount(HorseList)
    expect(wrapper.findAll('[data-test="horse-row"]')).toHaveLength(TOTAL_HORSES)
  })

  it('renders the horse name, condition and a color swatch', () => {
    const horses = useHorsesStore()
    horses.generateHorses()
    const wrapper = mount(HorseList)
    const firstRow = wrapper.find('[data-test="horse-row"]')
    const first = horses.horses[0]!
    expect(firstRow.text()).toContain(first.name)
    expect(firstRow.text()).toContain(String(first.condition))
    const swatch = firstRow.find('.horse-list__swatch')
    expect((swatch.element as HTMLElement).style.backgroundColor).toBeTruthy()
  })
})
