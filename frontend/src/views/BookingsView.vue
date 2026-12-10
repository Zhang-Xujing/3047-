<script setup>
import { ref, onMounted, watch } from 'vue'
import { OTable, OTableColumn } from '@oruga-ui/oruga-next'
import { apiRequest } from '../services/api.js'

const data = ref([])
const total = ref(0)
const loading = ref(false)
const sortField = ref('numTickets')
const sortOrder = ref('asc')
const page = ref(1)
const perPage = ref(10)
const search = ref('')
let lastRequest = 0

const loadAsyncData = async function () {
  const params = new URLSearchParams({
    sort_by: `${sortField.value}.${sortOrder.value}`,
    email: search.value,
    page: page.value,
  })
  const request = ++lastRequest
  loading.value = true

  try {
    const result = await apiRequest(`/api/bookings?${params}`)
    if (request !== lastRequest) return

    perPage.value = result.perPage
    total.value = result.total
    data.value = result.bookings
  } catch (error) {
    if (request !== lastRequest) return

    data.value = []
    total.value = 0
    alert(error.message)
  } finally {
    if (request === lastRequest) loading.value = false
  }
}

const onPageChange = function (newPage) {
  page.value = newPage
  loadAsyncData()
}

const onSort = function (column, order) {
  sortField.value = column.field
  sortOrder.value = order
  loadAsyncData()
}

watch(() => search.value, () => {
  page.value = 1
  loadAsyncData()
})

onMounted(loadAsyncData)
</script>

<template>
  <section>
    <input class="form-control" v-model="search" placeholder="Search..." />
    <o-table
      :data="data"
      :loading="loading"
      paginated
      backend-pagination
      :total="total"
      :per-page="perPage"
      :current-page="page"
      aria-next-label="Next page"
      aria-previous-label="Previous page"
      aria-page-label="Page"
      aria-current-label="Current page"
      backend-sorting
      :default-sort="[sortField, sortOrder]"
      @page-change="onPageChange"
      @sort="onSort"
    >
      <o-table-column v-slot="{ row }" field="email" label="Email">
        <RouterLink :to="`/booking/${row._id}`">{{ row.email }}</RouterLink>
      </o-table-column>
      <o-table-column v-slot="{ row }" field="numTickets" label="#" numeric sortable>
        {{ row.numTickets }}
      </o-table-column>
      <o-table-column v-slot="{ row }" field="superhero" label="Superhero">
        {{ row.superhero }}
      </o-table-column>
      <o-table-column v-slot="{ row }" field="modified_at" label="Last Modified At">
        {{ row.modified_at ? new Date(row.modified_at).toLocaleDateString('en-GB') : '' }}
      </o-table-column>
      <o-table-column v-slot="{ row }" field="payment" label="Payment">
        {{ row.paymentMethod ?? row.payment }}
      </o-table-column>
    </o-table>
  </section>
</template>
