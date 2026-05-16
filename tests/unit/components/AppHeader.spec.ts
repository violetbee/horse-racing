import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import AppHeader from '@/components/AppHeader.vue'
import { useRaceStore } from '@/stores/race'

describe('AppHeader.vue', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('disables START when no program has been generated', () => {
    const wrapper = mount(AppHeader)
    const start = wrapper.find('[data-test="start-button"]')
    expect((start.element as HTMLButtonElement).disabled).toBe(true)
  })

  it('enables START after generating a program', async () => {
    const wrapper = mount(AppHeader)
    await wrapper.find('[data-test="generate-button"]').trigger('click')
    expect(
      (wrapper.find('[data-test="start-button"]').element as HTMLButtonElement).disabled,
    ).toBe(false)
  })

  it('shows PAUSE while the race is running and RESUME when paused', async () => {
    const race = useRaceStore()
    race.generateProgram()
    const wrapper = mount(AppHeader)

    await wrapper.find('[data-test="start-button"]').trigger('click')
    expect(wrapper.find('[data-test="start-button"]').text()).toBe('PAUSE')

    await wrapper.find('[data-test="start-button"]').trigger('click')
    expect(wrapper.find('[data-test="start-button"]').text()).toBe('RESUME')
  })
})
