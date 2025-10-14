import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export function useApiServiceAll(apiMethod, filterParams) {
  const router = useRouter()
  const route = useRoute()

  const search = ref(String(route.query.search || ''))
  const loading = ref(false)
  const list = ref([])

  const params = computed(() => {
    return {
      query: {
        search: search.value,
        ...(filterParams?.value?.query || {}),
      },
      body: {
        ...(filterParams?.value?.body || {}),
      }
    }
  })

  const fetchData = async () => {
    loading.value = true
    try {
      const response = await apiMethod(params.value.query, params.value.body)
      list.value = response.data || []
    } finally {
      loading.value = false
    }
  }

  watch(() => search.value, () => {
    fetchData()
    router.replace({
      query: { ...route.query, search: search.value }
    })
  })

  return {
    loading,
    list,
    search,
    fetchData,
    params
  }
}
