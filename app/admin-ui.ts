import type { InjectionKey, Ref } from 'vue'

export const adminKey: InjectionKey<{
  ask: (message: string, action?: string) => Promise<boolean>
  notify: (message: string, error?: boolean) => void
  publish: () => Promise<void>
  publishing: Ref<boolean>
}> = Symbol('admin')

export const useAdmin = () => inject(adminKey)!

export function useDraft(form: object, busy: Ref<boolean>) {
  const { ask } = useAdmin()
  const snapshot = () => JSON.stringify(form)
  const saved = ref(snapshot())
  const dirty = computed(() => saved.value !== snapshot())
  const markSaved = () => { saved.value = snapshot() }
  const discard = () => !busy.value && (!dirty.value || ask('تغییرها ذخیره نشده است. ادامه می دهید؟', 'نادیده گرفتن'))
  onBeforeRouteLeave(discard)
  onBeforeRouteUpdate((to, from) => to.path === from.path || discard())
  function warn(e: BeforeUnloadEvent) {
    if (!dirty.value && !busy.value) return
    e.preventDefault()
    e.returnValue = true
  }
  onMounted(() => window.addEventListener('beforeunload', warn))
  onUnmounted(() => window.removeEventListener('beforeunload', warn))
  return { dirty, markSaved, discard }
}
