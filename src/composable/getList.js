import { computed, ref } from 'vue'
import { watchPagination } from '/@src/composable/useWatch'
import { useRoute, useRouter } from 'vue-router'

export function useApiService(apiMethod, filterParams, withRoute = true) {
  const router = useRouter()
  const route = useRoute()

  const search = ref(withRoute ? String(route.query.search || '') : '')
  const limit = ref(withRoute ? Number(route.query.limit || 20) : 20)
  const page = ref(withRoute ? Number(route.query.page || 1) : 1)
  const limits = ref([10, 20, 30, 40, 50])
  const loading = ref(false)
  const total = ref(0)
  const list = ref([])

  const params = computed(() => {
    return {
      query: {
        search: search.value,
        ...(filterParams?.value?.query || {}),
      },
      body: {
        page: page.value - 1,
        limit: limit.value,
        ...(filterParams?.value?.body || {}),
      }
    }
  })

  const fetchData = async () => {
    loading.value = true
    try {
      const response = await apiMethod(params.value.query, params.value.body)
      total.value = response.data.total
      list.value = response.data.list || []
    } finally {
      loading.value = false
    }
  }

  watchPagination(params, page, () => {
    fetchData()
    if (withRoute) {
      router.replace({
        query: {
          ...route.query,
          page: page.value,
          limit: limit.value,
          search: search.value,
          ...(filterParams?.value?.query || {}),
          ...(filterParams?.value?.body || {})
        }
      })
    }
  })

  return {
    loading,
    total,
    list,
    page,
    search,
    limit,
    limits,
    fetchData,
    params
  }
}
