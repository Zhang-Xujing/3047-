<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { apiRequest } from '../services/api.js'

const route = useRoute()
const router = useRouter()

const booking = ref({
  email: '',
  numTickets: 1,
  payment: 'Credit Card',
  team: '',
  superhero: '',
  terms: false,
})

const superheroes = computed(() => {
  if (booking.value.team === 'Avengers') {
    return ['Captain America', 'Iron Man', 'Thor', 'Hulk', 'Black Widow', 'Hawkeye']
  } else if (booking.value.team === 'JLA') {
    const heroes = ['Superman', 'Batman', 'Wonder Woman', 'Flash', 'Green Lantern', 'Aquaman']
    if (booking.value.superhero === 'Cyborg') {
      heroes.push('Cyborg')
    }
    return heroes
  } else {
    return []
  }
})

watch(() => booking.value.team, (newTeam) => {
  if (!newTeam) {
    booking.value.superhero = ''
  } else if (!superheroes.value.includes(booking.value.superhero)) {
    booking.value.superhero = superheroes.value[0]
  }
})

const getBooking = async function () {
  try {
    const json = await apiRequest('/api/bookings/' + route.params.id)

    json.payment = json.paymentMethod ?? json.payment
    if (json.team === 'Justice League') {
      json.team = 'JLA'
    }
    console.log('Fetched booking:', json)
    booking.value = json
  } catch (err) {
    console.error('Error while fetching booking:', err)
    alert('Could not load booking: ' + err.message)
  }
}

onMounted(async () => {
  if (route.params.id) {
    await getBooking()
  }
})

const submitBooking = async function () {
  let url = '/api/bookings'
  let method = 'POST'
  const data = { ...booking.value }

  if (route.name === 'edit-booking') {
    url = url + '/' + booking.value._id
    method = 'PUT'
    if ('paymentMethod' in data) {
      data.paymentMethod = data.payment
    }
  }

  try {
    const json = await apiRequest(url, method, data)

    console.log('Booking saved:', json)
    alert(JSON.stringify(json))
  } catch (err) {
    console.error('Error while submitting booking:', err)
    alert('Booking could not be saved: ' + err.message)
  }
}

const deleteBooking = async function () {
  try {
    const json = await apiRequest('/api/bookings/' + booking.value._id, 'DELETE')
    console.log(json)
    alert(JSON.stringify(json))
    router.push('/')
  } catch (err) {
    alert('Booking could not be deleted: ' + err.message)
  }
}
</script>

<template>
    <main>
        <div v-if="route.name === 'view-booking'">
            <h1>{{ booking.email }}</h1>
            <p>Number of Tickets: {{ booking.numTickets }}</p>
            <p>Payment Method: {{ booking.payment }}</p>
            <p>Favourite Team: {{ booking.team }}</p>
            <p>Favourite Hero: {{ booking.superhero }}</p>
            <p>Terms and Conditions: {{ booking.terms }}</p>
        </div>
        <form v-if="route.name !== 'view-booking'" class="container my-5" @submit.prevent="submitBooking">
            <div class="row mb-3">
                <label for="inputEmail3" class="col-sm-2 col-form-label">Email</label>
                <div class="col-sm-10">
                    <input type="email" class="form-control" id="inputEmail3" v-model="booking.email" required>
                </div>
            </div>
            <div class="row mb-3">
                <label for="inputPassword3" class="col-sm-2 col-form-label">Number of Tickets</label>
                <div class="col-sm-10">
                    <input type="number" class="form-control" id="inputPassword3" v-model="booking.numTickets" min="1"
                        max="4">
                </div>
            </div>
            <fieldset class="row mb-3">
                <legend class="col-form-label col-sm-2 pt-0">Radios</legend>
                <div class="col-sm-10">
                    <div class="form-check">
                        <input class="form-check-input" type="radio" v-model="booking.payment" id="gridRadios1"
                            value="Credit Card" checked>
                        <label class="form-check-label" for="gridRadios1">
                            Pay with Credit Card
                        </label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" v-model="booking.payment" id="gridRadios2"
                            value="Paypal">
                        <label class="form-check-label" for="gridRadios2">
                            Pay with Paypal
                        </label>
                    </div>
                    <div class="form-check disabled">
                        <input class="form-check-input" type="radio" v-model="booking.payment" id="gridRadios3"
                            value="Octopus" disabled>
                        <label class="form-check-label" for="gridRadios3">
                            Pay with Octopus
                        </label>
                    </div>
                </div>
            </fieldset>

            <div class="row mb-3">
                <label class="col-sm-2 col-form-label">Favourite Team</label>
                <select class="form-select" aria-label="Default select example" v-model="booking.team">
                    <option value="" selected>Open this select menu</option>
                    <option value="Avengers">Avengers</option>
                    <option value="JLA">Justice League</option>
                </select>
            </div>
            <div class="row mb-3">
                <label class="col-sm-2 col-form-label">Favourite Hero</label>
                <select class="form-select" aria-label="Default select example" v-model="booking.superhero" id="superhero" :disabled="!booking.team">
                    <option v-for="superhero in superheroes" :key="superhero" :value="superhero">{{ superhero }}</option>
                </select>
            </div>
            <div class="row mb-3">
                <div class="col-sm-10 offset-sm-2">
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" id="gridCheck1" v-model="booking.terms">
                        <label class="form-check-label" for="gridCheck1">
                            Agree to terms and conditions
                        </label>
                    </div>
                </div>
            </div>
            <button v-if="route.name === 'booking-create'" type="submit" class="btn btn-primary">Buy Tickets</button>
            <button v-if="route.name === 'edit-booking'" type="submit" class="btn btn-primary" :disabled="!booking._id">Update</button>
            <button v-if="route.name === 'edit-booking'" type="button" class="btn btn-danger" :disabled="!booking._id" @click="deleteBooking">Delete Booking</button>
        </form>
    </main>
</template>
